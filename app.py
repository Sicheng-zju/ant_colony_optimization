from __future__ import annotations

import math
import random
from dataclasses import dataclass
from typing import Dict, List, Tuple

from flask import Flask, jsonify, render_template, request


Point = Tuple[float, float]
Path = List[int]


@dataclass
class AntColonyConfig:
    num_points: int
    num_ants: int
    num_iterations: int
    alpha: float
    beta: float
    evaporation_rate: float
    q: float = 1.0
    seed: int | None = None


class AntColony:
    def __init__(self, distance_matrix: List[List[float]], config: AntColonyConfig) -> None:
        self.distance_matrix = distance_matrix
        self.config = config
        self.num_nodes = len(distance_matrix)
        self.pheromone = [[1.0 for _ in range(self.num_nodes)] for _ in range(self.num_nodes)]
        self.heuristic = self._compute_heuristic()
        if config.seed is not None:
            random.seed(config.seed)

    def _compute_heuristic(self) -> List[List[float]]:
        heuristic = [[0.0 for _ in range(self.num_nodes)] for _ in range(self.num_nodes)]
        for i in range(self.num_nodes):
            for j in range(self.num_nodes):
                if i == j:
                    heuristic[i][j] = 0.0
                else:
                    distance = self.distance_matrix[i][j]
                    heuristic[i][j] = 1.0 / distance if distance > 0 else 0.0
        return heuristic

    def run(self) -> Dict[str, object]:
        best_path: Path | None = None
        best_length = float("inf")
        history: List[Dict[str, object]] = []

        for iteration in range(self.config.num_iterations):
            paths: List[Tuple[Path, float]] = []
            ant_paths_for_animation = []
            for _ in range(self.config.num_ants):
                path = self._construct_path()
                length = self._path_length(path)
                paths.append((path, length))
                ant_paths_for_animation.append(path)
                if length < best_length:
                    best_length = length
                    best_path = path
            self._update_pheromones(paths)
            # 深拷贝当前信息素矩阵
            pheromone_snapshot = [row[:] for row in self.pheromone]
            history.append(
                {
                    "iteration": iteration + 1,
                    "best_path": best_path if best_path is not None else [],
                    "best_length": best_length,
                    "ant_paths": ant_paths_for_animation,
                    "pheromone": pheromone_snapshot,
                }
            )

        return {
            "best_path": best_path if best_path is not None else [],
            "best_length": best_length,
            "history": history,
        }

    def _construct_path(self) -> Path:
        start_node = random.randrange(self.num_nodes)
        path = [start_node]
        available_nodes = set(range(self.num_nodes))
        available_nodes.remove(start_node)

        while available_nodes:
            current = path[-1]
            next_node = self._choose_next_node(current, available_nodes)
            path.append(next_node)
            available_nodes.remove(next_node)

        return path

    def _choose_next_node(self, current: int, candidates: set[int]) -> int:
        weights = []
        total_weight = 0.0
        for node in candidates:
            pheromone_level = self.pheromone[current][node] ** self.config.alpha
            heuristic_value = self.heuristic[current][node] ** self.config.beta
            weight = pheromone_level * heuristic_value
            weights.append((node, weight))
            total_weight += weight

        if total_weight == 0.0:
            return random.choice(list(candidates))

        r = random.random() * total_weight
        cumulative = 0.0
        for node, weight in weights:
            cumulative += weight
            if cumulative >= r:
                return node

        return weights[-1][0]

    def _path_length(self, path: Path) -> float:
        length = 0.0
        for i in range(len(path)):
            start = path[i]
            end = path[(i + 1) % len(path)]
            length += self.distance_matrix[start][end]
        return length

    def _update_pheromones(self, paths: List[Tuple[Path, float]]) -> None:
        for i in range(self.num_nodes):
            for j in range(self.num_nodes):
                self.pheromone[i][j] *= 1.0 - self.config.evaporation_rate
                if self.pheromone[i][j] < 1e-12:
                    self.pheromone[i][j] = 1e-12

        for path, length in paths:
            if length == 0:
                continue
            contribution = self.config.q / length
            for i in range(len(path)):
                start = path[i]
                end = path[(i + 1) % len(path)]
                self.pheromone[start][end] += contribution
                self.pheromone[end][start] += contribution


def generate_points(num_points: int, width: int = 780, height: int = 520, seed: int | None = None) -> List[Point]:
    rng = random.Random(seed)
    padding = 20
    return [
        (
            rng.uniform(padding, width - padding),
            rng.uniform(padding, height - padding),
        )
        for _ in range(num_points)
    ]


def build_distance_matrix(points: List[Point]) -> List[List[float]]:
    matrix: List[List[float]] = []
    for i, (x1, y1) in enumerate(points):
        row: List[float] = []
        for j, (x2, y2) in enumerate(points):
            if i == j:
                row.append(0.0)
            else:
                row.append(math.dist((x1, y1), (x2, y2)))
        matrix.append(row)
    return matrix


app = Flask(__name__)


@app.route("/")
def index() -> str:
    return render_template("index.html")


@app.route("/run", methods=["POST"])
def run_simulation():
    payload = request.get_json(force=True)
    
    # Get user-defined points
    points = payload.get("points")
    if not points or len(points) < 5:
        return jsonify({"error": "At least 5 cities are required."}), 400
    
    if len(points) > 60:
        return jsonify({"error": "Maximum 60 cities allowed."}), 400
    
    config = AntColonyConfig(
        num_points=len(points),
        num_ants=int(payload.get("numAnts", 30)),
        num_iterations=int(payload.get("numIterations", 50)),
        alpha=float(payload.get("alpha", 1.0)),
        beta=float(payload.get("beta", 5.0)),
        evaporation_rate=float(payload.get("evaporation", 0.5)),
    )

    if config.num_ants < 1 or config.num_ants > 120:
        return jsonify({"error": "numAnts must be between 1 and 120."}), 400

    if config.num_iterations < 1 or config.num_iterations > 400:
        return jsonify({"error": "numIterations must be between 1 and 400."}), 400

    if not (0.0 < config.evaporation_rate < 1.0):
        return jsonify({"error": "evaporation must be between 0 and 1."}), 400

    distance_matrix = build_distance_matrix(points)

    colony = AntColony(distance_matrix, config)
    result = colony.run()

    response = {
        "points": points,
        "bestPath": result["best_path"],
        "bestLength": result["best_length"],
        "history": result["history"],
    }
    return jsonify(response)


if __name__ == "__main__":
    app.run(debug=True)
