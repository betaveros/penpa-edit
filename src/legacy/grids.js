// Geometry of Penpa's non-square boards.
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_p.js, class_hex.js,
// class_tri.js, class_pyramid.js, class_uniform.js; MIT, (c) Opt-Pan and
// Swaroop Guggilam) by tools/port_grids.py. Puzzle data is keyed by Penpa's
// point indices, so each board's point table has to be built exactly as Penpa
// builds it. Only the geometry is taken (point tables, which points each mode
// snaps to, arrow-key movement); drawing is done by the renderer. The classes
// are wrapped by grid/points.js, which is the interface the rest of the app
// uses. Regenerate rather than hand-edit.

/** Values Penpa reads from its New Grid form while building a board. */
export const INPUT = { nb_space1: 0, nb_space2: 0, nb_space3: 0, nb_space4: 0, nb_penrose1: 0, nb_penrose2: 0 };


class Point {
    constructor(x, y, type, adjacent, surround, use, neighbor = [], adjacent_dia = [], type2 = 0, index = null, edge_to_vertex = []) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.type2 = type2;
        this.adjacent = adjacent;
        this.adjacent_dia = adjacent_dia;
        this.surround = surround;
        this.neighbor = neighbor;
        this.edge_to_vertex = edge_to_vertex;
        this.use = use;
        this.index = index;
    }
}

class Puzzle {
    constructor(gridtype) {
        this.gridtype = gridtype;
        this.canvasx = 0;
        this.canvasy = 0;
        this.center_n = 0;
        this.center_n0 = 0;
        this.margin = 6;
        this.theta = 0;
        this.reflect = [1, 1];
        this.selection = [];
        this.cursol = 0;
        this.cursolS = 0;
        this.drawing = false;
        this.last = -1;
        this.draw_edges = false;
        this.settings = {};
        this.corner_table = [];
        this.centerlist = [];
        this.types = [[0], [1], [2, 3, 4], [6], [5]];
    }
    reset() { this.point = []; }
    canvas_size_setting() {}
    redraw() {}
    make_frameline() {}
    canvasxy_update() { this.canvasx = this.width_c * this.size; this.canvasy = this.height_c * this.size; }

    fill_neighbors(point) {
        for (var i in point) {
            if (this.types[0].indexOf(point[i].type) !== -1) {
                for (let j = 0; j < point[i].neighbor.length; j++) {
                    point[point[i].neighbor[j]].neighbor.push(parseInt(i));
                }
                for (let j = 0; j < point[i].surround.length; j++) {
                    point[point[i].surround[j]].neighbor.push(parseInt(i));
                }
            }
        }
        for (var i in point) {
            if (this.types[1].indexOf(point[i].type) !== -1 || this.types[2].indexOf(point[i].type) !== -1) {
                point[i].neighbor = [...new Set(point[i].neighbor)];
            }
        }
        return point;
    }

    fix_points(point) {
        // First pass - reset fields
        for (var i in point) {
            if (this.types[0].indexOf(point[i].type) !== -1) {
                point[i].adjacent = [];
            }
            if (this.types[1].indexOf(point[i].type) !== -1) {
                point[i].adjacent = [];
                point[i].neighbor = [];
                point[i].edge_to_vertex = [];
            }
            if (this.types[2].indexOf(point[i].type) !== -1) {
                point[i].adjacent = [];
                point[i].neighbor = [];
                point[i].edge_to_vertex = [];
            }
        }

        // Second pass - correctly link edges with their incident vertices, and vice versa
        for (var i in point) {
            // For all cells
            if (this.types[0].indexOf(point[i].type) !== -1 && point[i].use !== -1) {
                let deltas = [];
                let vertices = point[i].surround;
                let edge_bank = point[i].neighbor;
                vertices = [...new Set(vertices)]
                edge_bank = [...new Set(edge_bank)];
                // Find all possible pairs of vertices
                for (let j = 0; j < vertices.length; j++) {
                    point[vertices[j]].neighbor.push(parseInt(i));
                    for (let k = j + 1; k < vertices.length; k++) {
                        let not_connected = false;
                        let vertex1 = point[vertices[j]];
                        let vertex2 = point[vertices[k]];
                        for (let l = 0; l < vertices.length; l++) {
                            if (l !== j && l !== k) {
                                if ((this.distance_to_line(vertex1, vertex2, point[vertices[l]]) < 0.001) && this.between_points(vertex1, vertex2, point[vertices[l]])) {
                                    not_connected = true;
                                }
                            }
                        }
                        if (!not_connected) {
                            for (let l = 0; l < edge_bank.length; l++) {
                                let delta = this.distance_to_line(vertex1, vertex2, point[edge_bank[l]]);
                                if (this.between_points(vertex1, vertex2, point[edge_bank[l]])) {
                                    deltas.push({
                                        diff: delta,
                                        v1: Math.min(vertices[j], vertices[k]),
                                        v2: Math.max(vertices[j], vertices[k]),
                                        edge: edge_bank[l]
                                    });
                                }
                            }
                        }
                    }
                }
                // Sort the distance, and find the best matches
                deltas.sort((a, b) => a.diff - b.diff);
                let edges = [];
                for (let j = 0; j < vertices.length; j++) {
                    // Fill in the edge_to_vertex data, and add the cell to the edge's neighbour
                    point[deltas[j].edge].edge_to_vertex = [deltas[j].v1, deltas[j].v2];
                    point[deltas[j].edge].neighbor.push(parseInt(i));
                    edges.push(deltas[j].edge);
                }
                point[i].neighbor = edges;
            }
        }
        // Third pass - fix cells and vertices' adjacent fields
        for (var i in point) {
            // For all edges, which now have correct edge_to_vertex and neighbor data
            if (this.types[2].indexOf(point[i].type) !== -1) {
                let edge = point[i];
                for (let j = 0; j < 2; j++) {
                    // Fix vertices adjacent
                    if (!!edge.edge_to_vertex) {
                        if (edge.edge_to_vertex.length == 2) {
                            point[edge.edge_to_vertex[j]].adjacent.push(parseInt(edge.edge_to_vertex[(j + 1) % 2]));
                        }
                    }
                    // Fix cells adjacent
                    if (edge.neighbor.length == 2) {
                        point[edge.neighbor[j]].adjacent.push(parseInt(edge.neighbor[(j + 1) % 2]));
                    }
                }
                // Fix vertices' edge_to_vertex
                if (!!edge.edge_to_vertex) {
                    for (let j = 0; j < edge.edge_to_vertex.length; j++)
                        point[edge.edge_to_vertex[j]].edge_to_vertex.push(parseInt(i));
                }
            }
        }
        return point;
    }

    point_connect_corners(point) {
        for (var i in point) {
            if (this.types[2].indexOf(point[i].type) !== -1) {
                let edge = point[i];
                let cells = edge.neighbor;
                let vertices = edge.edge_to_vertex;
                if (vertices.length == 2) {
                    for (let j = 0; j < cells.length; j++) {
                        if (!!point[this.corner_table[cells[j]][vertices[0]]] && !!point[this.corner_table[cells[j]][vertices[1]]]) {
                            point[this.corner_table[cells[j]][vertices[0]]].adjacent.push(parseInt(this.corner_table[cells[j]][vertices[1]]));
                            point[this.corner_table[cells[j]][vertices[1]]].adjacent.push(parseInt(this.corner_table[cells[j]][vertices[0]]));
                        }
                    }
                }
                if (cells.length == 2) {
                    for (let j = 0; j < 2; j++) {
                        if (!!point[this.corner_table[cells[0]][vertices[j]]] && !!point[this.corner_table[cells[1]][vertices[j]]]) {
                            point[this.corner_table[cells[1]][vertices[j]]].adjacent.push(parseInt(this.corner_table[cells[0]][vertices[j]]));
                            point[this.corner_table[cells[0]][vertices[j]]].adjacent.push(parseInt(this.corner_table[cells[1]][vertices[j]]));
                        }
                    }
                }
            }
        }
        return point;
    }

    point_fillin_corners(point) {
        let cells = [];
        let corners = [];
        for (var i in point) {
            if (this.types[0].indexOf(point[i].type) !== -1) {
                cells.push(parseInt(i));
            }
            if (this.types[3].indexOf(point[i].type) !== -1 && point[i].use === 1) {
                corners.push(parseInt(i));
                point[i].adjacent = [];
                point[i].neighbor = [];
                point[i].surround = [];
            }
        }
        for (let i = 0; i < cells.length; i++) {
            this.corner_table[cells[i]] = [];
            let cell = point[cells[i]];
            for (let j = 0; j < cell.surround.length; j++) {
                let vertex = point[cell.surround[j]];
                let min = 1;
                let corner = 0;
                for (let k = 0; k < corners.length; k++) {
                    let corner_point = point[corners[k]];
                    let diff = this.distance_to_line(cell, vertex, corner_point);
                    if ((min > diff) && (Math.min(vertex.use, cell.use) !== -1) && this.between_points(vertex, cell, corner_point)) {
                        min = diff;
                        corner = corners[k];
                    }
                }
                if (corner !== 0) {
                    point[corner].surround.push(parseInt(cell.surround[j]));
                    point[corner].neighbor.push(parseInt(cells[i]));
                    this.corner_table[cells[i]][cell.surround[j]] = corner;
                }
            }
        }
        return point;
    }

    distance_to_line(line1, line2, point) {
        if (!line1 || !line2 || !point) {
            return Number.MAX_VALUE;
        }
        return Math.abs((line1.y - line2.y) * point.x - (line1.x - line2.x) * point.y + (line1.x * line2.y) - (line1.y * line2.x)) /
            Math.sqrt((line1.y - line2.y) ** 2 + (line1.x - line2.x) ** 2);
    }

    between_points(p1, p2, test) {
        if (!p1 || !p2 || !test) {
            return false;
        }
        return (Math.min(p1.x, p2.x) <= (test.x + 0.00001)) && ((test.x - 0.00001) <= Math.max(p1.x, p2.x)) &&
            (Math.min(p1.y, p2.y) <= (test.y + 0.00001)) && ((test.y - 0.00001) <= Math.max(p1.y, p2.y));
    }

    create_corners(point, radius, k) {
        for (var i in point) {
            if (this.types[0].indexOf(point[i].type) !== -1 && point[i].use !== -1) {
                this.corner_table[i] = [];
                let cell = point[i];
                for (let j = 0; j < cell.surround.length; j++) {
                    point[k] = new Point(cell.x * radius + point[cell.surround[j]].x * (1 - radius), cell.y * radius + point[cell.surround[j]].y * (1 - radius), 6, [], [parseInt(cell.surround[j])], 1, [parseInt(i)]);
                    this.corner_table[i][cell.surround[j]] = parseInt(k);
                    k = k + 1;
                }
            }
        }
        return [point, k];
    }

    point_move(x, y, theta) {
        var x0 = this.canvasx * 0.5 + 0.5; // Rotate the canvas center +0.5, enter x,y +0.5 when moving in parallel
        var y0 = this.canvasy * 0.5 + 0.5;
        var x1, y1, x2, y2;
        theta = theta / 180 * Math.PI;
        for (var i in this.point) {
            x1 = this.point[i].x + x;
            y1 = this.point[i].y + y;
            x2 = (x1 - x0) * Math.cos(theta) - (y1 - y0) * Math.sin(theta) + x0;
            y2 = (x1 - x0) * Math.sin(theta) + (y1 - y0) * Math.cos(theta) + y0;
            this.point[i].x = x2;
            this.point[i].y = y2;
        }
        this.point_usecheck();
    }

    search_center() {
        var xmax = 0,
            xmin = 1e5;
        var ymax = 0,
            ymin = 1e5;
        for (var i of this.centerlist) {
            if (this.point[i].x > xmax) {
                xmax = this.point[i].x;
            }
            if (this.point[i].x < xmin) {
                xmin = this.point[i].x;
            }
            if (this.point[i].y > ymax) {
                ymax = this.point[i].y;
            }
            if (this.point[i].y < ymin) {
                ymin = this.point[i].y;
            }
        }
        var x = (xmax + xmin) / 2;
        var y = (ymax + ymin) / 2;
        this.width = (xmax - xmin) / this.size + 2;
        this.height = (ymax - ymin) / this.size + 2;

        var min0, min = 10e6;
        var num = 0;
        for (var i in this.point) {
            min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
            if (min0 < min) {
                min = min0;
                num = i;
            }
        }
        this.center_n = parseInt(num);
    }

    point_reflect_LR() {
        var x0 = this.canvasx * 0.5 + 0.5;
        for (var i in this.point) {
            this.point[i].x = 2 * x0 - this.point[i].x;
        }
        this.point_usecheck();
    }

    point_reflect_UD() {
        var y0 = this.canvasy * 0.5 + 0.5;
        for (var i in this.point) {
            this.point[i].y = 2 * y0 - this.point[i].y;
        }
        this.point_usecheck();
    }

    point_usecheck() {
        for (var i in this.point) {
            if (this.point[i].use !== -1) {
                if (this.point[i].x < this.margin || this.point[i].x > this.canvasx - this.margin || this.point[i].y < this.margin || this.point[i].y > this.canvasy - this.margin) {
                    this.point[i].use = 0;
                } else {
                    this.point[i].use = 1;
                }
            }
        }
    }

    rotate_theta(th, sign = 1) {
        th = (th + (sign * this.theta));
        if (this.reflect[0] === -1) {
            th = (180 - th + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            th = (360 - th + 360) % 360;
        }
        th = th / 180 * Math.PI;
        return th;
    }

    rotate_grid(th, canvasupdate = true) {
        this.theta = (this.theta + th * this.reflect[0] * this.reflect[1] + 360) % 360;
        if (canvasupdate) {
            this.canvasxy_update();
            this.canvas_size_setting();
        }
        this.point_move(0, 0, th);
        this.redraw();
    }

}

class Puzzle_hex extends Puzzle {
    constructor(nx, ny, size) {
        //盤面情報
        super('hex');
        this.nx = nx;
        this.ny = ny;
        this.width0 = Math.max(this.nx * 2, this.ny * Math.sqrt(3));
        this.height0 = Math.max(this.nx * 2, this.ny * Math.sqrt(3));
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.center_n = parseInt((this.nx * 3 + 1) ** 2 * 0.5 + (this.nx * 3) * 0.5 * (this.nx % 2));
        this.center_n0 = this.center_n;
        this.sudoku = [0, 0, 0, 0]; // This is for sudoku settings
        this.size = size;
        this.space = [INPUT.nb_space1];
        this.onoff_symbolmode_list = {
            "cross": 6,
            "arrow_cross": 6,
            "degital": 7,
            "degital_B": 7,
            "degital_G": 7,
            "degital_E": 7,
            "degital_f": 7,
            "arrow_eight": 6,
            "dice": 9,
            "polyomino": 9,
            "polyhex": 7
        };
        this.reset();
    }

    create_point() {
        var k = 0;
        var n = this.nx * 3 + 1;
        var adjacent, surround, type, use, neighbor, edge_to_vertex;
        var point = [];
        const index = (x, y) => [x, y];
        //center
        type = 0;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - n - 1 + j % 2, k - n + j % 2, k - 1, k + 1, k + n - 1 + j % 2, k + n + j % 2];
                surround = [k + n ** 2 - n - 1 + j % 2, k + 2 * n ** 2 - n + j % 2, k + n ** 2 - n + j % 2, k + 2 * n ** 2 + 1, k + n ** 2, k + 2 * n ** 2];
                neighbor = [k + 3 * n ** 2 - n + j % 2, k + 3 * n ** 2, k + 4 * n ** 2 - n - 1 + j % 2, k + 4 * n ** 2, k + 5 * n ** 2 - 1, k + 5 * n ** 2];
                point[k] = new Point((i + (j % 2) * 0.5 - (1 + 0.5 * ((this.nx + 1) % 2))) * this.size, (j - 1) * this.size * Math.sqrt(3) * 0.5, type, adjacent, surround, use, neighbor, [], 0, index(i, j));
                k++;
            }
        }
        //vertex
        type = 1;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k + n ** 2, k + n ** 2 + 1, k + n ** 2 + n + j % 2];
                surround = [k - n ** 2, k - n ** 2 + n - 1 + j % 2, k - n ** 2 + n + j % 2];
                edge_to_vertex = [k + 2 * n ** 2, k + 3 * n ** 2, k + 4 * n ** 2 + n - 1 + j % 2];
                point[k] = new Point(point[i + j * n].x, point[i + j * n].y + 2 / 3 * this.size * Math.sqrt(3) * 0.5, type, adjacent, surround, use, [], [], 0, null, edge_to_vertex);
                k++;
            }
        }
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - n ** 2 - n - (j + 1) % 2, k - n ** 2 - 1, k - n ** 2];
                surround = [k - 2 * n ** 2 - 1, k - 2 * n ** 2, k - 2 * n ** 2 + n - 1 + j % 2];
                edge_to_vertex = [k + n ** 2, k + 2 * n ** 2 - 1, k + 3 * n ** 2 - 1];
                point[k] = new Point(point[i + j * n].x - 0.5 * this.size, point[i + j * n].y + 1 / 3 * this.size * Math.sqrt(3) * 0.5, type, adjacent, surround, use, [], [], 0, null, edge_to_vertex);
                k++;
            }
        }
        //centervertex
        type = 2;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k + n - 1 + j % 2, k - n + j % 2];
                surround = [];
                neighbor = [k - 3 * n ** 2, k - 3 * n ** 2 + n - 1 + j % 2];
                edge_to_vertex = [k - n ** 2, k - 2 * n ** 2];
                point[k] = new Point(point[i + j * n].x - 0.25 * this.size, point[i + j * n].y + this.size * Math.sqrt(3) * 0.25, type, adjacent, surround, use, neighbor, [], 0, null, edge_to_vertex);
                k++;
            }
        }
        type = 3;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k + n + j % 2, k - n - 1 + j % 2];
                surround = [];
                neighbor = [k - 4 * n ** 2, k - 4 * n ** 2 + n + j % 2];
                edge_to_vertex = [k - 2 * n ** 2 + 1, k - 3 * n ** 2];
                point[k] = new Point(point[i + j * n].x + 0.25 * this.size, point[i + j * n].y + this.size * Math.sqrt(3) * 0.25, type, adjacent, surround, use, neighbor, [], 0, null, edge_to_vertex);
                k++;
            }
        }
        type = 4;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - 1, k + 1];
                surround = [];
                neighbor = [k - 5 * n ** 2, k - 5 * n ** 2 + 1];
                edge_to_vertex = [k - 3 * n ** 2 + 1, k - 4 * n ** 2 - n + j % 2];
                point[k] = new Point(point[i + j * n].x + 0.5 * this.size, point[i + j * n].y, type, adjacent, surround, use, neighbor, [], 0, null, edge_to_vertex);
                k++;
            }
        }
        //  compass
        var r = 1 / 6;
        type = 5;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [];
                surround = [];
                point[k] = new Point(point[i + j * n].x - r * this.size, point[i + j * n].y - r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + r * this.size, point[i + j * n].y - r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x - 2 * r * this.size, point[i + j * n].y, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + 2 * r * this.size, point[i + j * n].y, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x - r * this.size, point[i + j * n].y + r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + r * this.size, point[i + j * n].y + r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
            }
        }

        //  corner
        var r = 1 / 6;
        type = 6;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                neighbor = [i + j * n];
                this.corner_table[i + j * n] = [];
                this.corner_table[i + j * n][point[i + j * n].surround[0]] = k;
                this.corner_table[i + j * n][point[i + j * n].surround[1]] = k+1;
                this.corner_table[i + j * n][point[i + j * n].surround[2]] = k+2;
                this.corner_table[i + j * n][point[i + j * n].surround[5]] = k+3;
                this.corner_table[i + j * n][point[i + j * n].surround[4]] = k+4;
                this.corner_table[i + j * n][point[i + j * n].surround[3]] = k+5;
                surround = [];
                adjacent = [k - 6 * (n + 1) + 4 + 6 * (j % 2), k - 4, k + 1, k + 3];
                point[k] = new Point(point[i + j * n].x - r * this.size * Math.sqrt(3), point[i + j * n].y - r * this.size, type, adjacent, [point[i + j * n].surround[0]], use, neighbor);
                k++;
                adjacent = [k - 6 * (n + 1) + 4 + 6 * (j % 2), k - 6 * (n + 1) + 8 + 6 * (j % 2), k - 1, k + 1];
                point[k] = new Point(point[i + j * n].x, point[i + j * n].y - 2 * r * this.size, type, adjacent, [point[i + j * n].surround[1]], use, neighbor);
                k++;
                adjacent = [k - 6 * (n + 1) + 8 + 6 * (j % 2), k - 1, k + 3, k + 4];
                point[k] = new Point(point[i + j * n].x + r * this.size * Math.sqrt(3), point[i + j * n].y - r * this.size, type, adjacent, [point[i + j * n].surround[2]], use, neighbor);
                k++;
                adjacent = [k - 4, k - 3, k + 1, k + 6 * (n - 1) - 2 + 6 * (j % 2)];
                point[k] = new Point(point[i + j * n].x - r * this.size * Math.sqrt(3), point[i + j * n].y + r * this.size, type, adjacent, [point[i + j * n].surround[5]], use, neighbor);
                k++;
                adjacent = [k - 1, k + 1, k + 6 * (n - 1) - 2 + 6 * (j % 2), k + 6 * (n - 1) + 2 + 6 * (j % 2)];
                point[k] = new Point(point[i + j * n].x, point[i + j * n].y + 2 * r * this.size, type, adjacent, [point[i + j * n].surround[4]], use, neighbor);
                k++;
                adjacent = [k - 3, k - 1, k + 4, k + 6 * (n - 1) + 2 + 6 * (j % 2)];
                point[k] = new Point(point[i + j * n].x + r * this.size * Math.sqrt(3), point[i + j * n].y + r * this.size, type, adjacent, [point[i + j * n].surround[3]], use, neighbor);
                k++;
            }
        }
        this.types = [[0], [1], [2, 3, 4], [6], [5]];
        this.point = this.fill_neighbors(point);
    }

    listappend(centerlist) {
        var n = centerlist.length;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < 6; i++) {
                if (centerlist.indexOf(this.point[centerlist[j]].adjacent[i]) === -1) {
                    centerlist.push(this.point[centerlist[j]].adjacent[i]);
                }
            }
        }
        return centerlist;
    }

    reset_frame() {
        this.create_point();
        this.space = [INPUT.nb_space1];
        this.centerlist = [parseInt((this.nx * 3 + 1) ** 2 * 0.5 + (this.nx * 3) * 0.5 * (this.nx % 2))];
        this.cursol = this.centerlist[0];
        for (var j = 0; j < this.nx - 1 - this.space[0]; j++) {
            this.centerlist = this.listappend(this.centerlist);
        }
        this.search_center();
        this.canvasxy_update();
        this.canvas_size_setting();
        this.point_move((this.canvasx * 0.5 - this.point[this.center_n].x + 0.5), (this.canvasy * 0.5 - this.point[this.center_n].y + 0.5), this.theta);
        this.make_frameline();
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2, 3, 4];
                }
                break;
            case "number":
                if (submode === "3") {
                    type = [6];
                } else if (submode === "9") {
                    type = [5];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2, 3, 4];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2, 3, 4];
                } else if (submode === "5") {
                    type = [0, 2, 3, 4];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2, 3, 4];
                } else if (submode === "6") {
                    type = [1, 2, 3, 4];
                } else {
                    type = [1];
                }
                break;
            case "wall":
                if (this.drawing) {
                    type = [this.point[this.last].type];
                } else {
                    type = [2, 3, 4];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0];
                }
                break;
            case "cage":
                case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2, 3, 4];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2, 3, 4];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2, 3, 4];
                        break;
                    case "mines":
                        type = [0, 1, 2, 3, 4];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    rotate_left() {
        this.rotate_grid(-30);
    }

    rotate_right() {
        this.rotate_grid(30);
    }

    direction_arrow8(x, y, x0, y0) {
        var angle = Math.atan2(y - y0, x - x0) * 360 / 2 / Math.PI + 180;
        if (this.reflect[0] === -1) {
            angle = (180 - angle + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            angle = (360 - angle + 360) % 360;
        }
        angle = (angle - this.theta + 360) % 360;
        angle -= 180;
        var a;
        if (angle < -150 || angle > 150) {
            a = 2;
        } else if (angle > -150 && angle < -90) {
            a = 0;
        } else if (angle > -90 && angle < -30) {
            a = 1;
        } else if (angle > -30 && angle < 30) {
            a = 3;
        } else if (angle > 30 && angle < 90) {
            a = 5;
        } else if (angle > 90 && angle < 150) {
            a = 4;
        }
        return a;
    }

}

class Puzzle_tri extends Puzzle {
    constructor(nx, ny, size) {
        //盤面情報
        super('tri');
        this.nx = nx;
        this.ny = ny;
        this.n0 = parseInt(this.nx * 4 / 3 + 4);
        this.margin = 10;
        this.size = size;
        this.space = [INPUT.nb_space1,
            INPUT.nb_space2,
        ];
        this.sudoku = [0, 0, 0, 0]; // This is for sudoku settings
        this.top_n = parseInt(this.n0 ** 2 + this.n0 * 2.5) - 1;
        this.width0 = this.nx + 1;
        this.height0 = this.ny * Math.sqrt(3) * 0.5 + 1;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;

        this.onoff_symbolmode_list = {
            "cross": 6,
            "arrow_cross": 6,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 6,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        var k = 0;
        var n = this.n0;
        var adjacent, surround, type, use, neighbor, edge_to_vertex;
        var point = [];
        const index = (x, y, t) => [x, y, t];
        //vertex
        type = 1;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - n - 1 + j % 2, k - n + j % 2, k - 1, k + 1, k + n - 1 + j % 2, k + n + j % 2];
                surround = [k + n ** 2 - n - 1 + j % 2, k + 2 * n ** 2 - n + j % 2, k + n ** 2 - n + j % 2, k + 2 * n ** 2 + 1, k + n ** 2, k + 2 * n ** 2];
                edge_to_vertex = [k + 3 * n ** 2 - n + j % 2, k + 3 * n ** 2, k + 4 * n ** 2 - n - 1 + j % 2, k + 4 * n ** 2, k + 5 * n ** 2 - 1, k + 5 * n ** 2];
                point[k] = new Point((i + (j % 2) * 0.5 - (1 + 0.5 * ((this.nx + 1) % 2))) * this.size, (j - 1) * this.size * Math.sqrt(3) * 0.5, type, adjacent, surround, use, [], [], 0, null, edge_to_vertex);
                k++;
            }
        }
        //center
        type = 0;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k + n ** 2, k + n ** 2 + 1, k + n ** 2 + n + j % 2];
                surround = [k - n ** 2, k - n ** 2 + n - 1 + j % 2, k - n ** 2 + n + j % 2];
                neighbor = [k + 2 * n ** 2, k + 3 * n ** 2, k + 4 * n ** 2 + n - 1 + j % 2];
                point[k] = new Point(point[i + j * n].x, point[i + j * n].y + 2 / 3 * this.size * Math.sqrt(3) * 0.5, type, adjacent, surround, use, neighbor, [], 0, index(i, j, 1));
                k++;
            }
        }
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - n ** 2 - n - (j + 1) % 2, k - n ** 2 - 1, k - n ** 2];
                surround = [k - 2 * n ** 2 - 1, k - 2 * n ** 2, k - 2 * n ** 2 + n - 1 + j % 2];
                neighbor = [k + n ** 2, k + 2 * n ** 2 - 1, k + 3 * n ** 2 - 1];
                point[k] = new Point(point[i + j * n].x - 0.5 * this.size, point[i + j * n].y + 1 / 3 * this.size * Math.sqrt(3) * 0.5, type, adjacent, surround, use, neighbor, [], 0, index(i, j, 0));
                k++;
            }
        }
        //centervertex
        type = 2;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k + n - 1 + j % 2, k - n + j % 2];
                surround = [];
                neighbor = [k - 2 * n ** 2, k - n ** 2];
                edge_to_vertex = [k - 3 * n ** 2, k - 3 * n ** 2 + n - 1 + j % 2];
                point[k] = new Point(point[i + j * n].x - 0.25 * this.size, point[i + j * n].y + this.size * Math.sqrt(3) * 0.25, type, adjacent, surround, use, neighbor, [], 0, null, edge_to_vertex);
                k++;
            }
        }
        type = 3;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k + n + j % 2, k - n - 1 + j % 2];
                surround = [];
                neighbor = [k - 3 * n ** 2, k - 2 * n ** 2 + 1];
                edge_to_vertex = [k - 4 * n ** 2, k - 4 * n ** 2 + n + j % 2];
                point[k] = new Point(point[i + j * n].x + 0.25 * this.size, point[i + j * n].y + this.size * Math.sqrt(3) * 0.25, type, adjacent, surround, use, neighbor, [], 0, null, edge_to_vertex);
                k++;
            }
        }
        type = 4;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - 1, k + 1];
                surround = [];
                neighbor = [k - 4 * n ** 2 - n + j % 2, k - 3 * n ** 2 + 1];
                edge_to_vertex = [k - 5 * n ** 2, k - 5 * n ** 2 + 1];
                point[k] = new Point(point[i + j * n].x + 0.5 * this.size, point[i + j * n].y, type, adjacent, surround, use, neighbor, [], 0, null, edge_to_vertex);
                k++;
            }
        }
        //  1/6
        var r = 0.16;
        type = 5;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [];
                surround = [];
                point[k] = new Point(point[i + j * n].x - r * this.size, point[i + j * n].y - r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + r * this.size, point[i + j * n].y - r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x - 2 * r * this.size, point[i + j * n].y, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + 2 * r * this.size, point[i + j * n].y, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x - r * this.size, point[i + j * n].y + r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + r * this.size, point[i + j * n].y + r * this.size * Math.sqrt(3), type, adjacent, surround, use);
                k++;
            }
        }

        //  1/6
        var r = 0.16;
        type = 6;
        for (var j = 0; j < n; j++) {
            for (var i = 0; i < n; i++) {
                if (i === 0 || i === n - 1 || j === 0 || j === n - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [];
                surround = [];
                point[k] = new Point(point[i + j * n].x - r * this.size * Math.sqrt(3), point[i + j * n].y - r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + r * this.size * Math.sqrt(3), point[i + j * n].y - r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x, point[i + j * n].y - 2 * r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x, point[i + j * n].y + 2 * r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x - r * this.size * Math.sqrt(3), point[i + j * n].y + r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * n].x + r * this.size * Math.sqrt(3), point[i + j * n].y + r * this.size, type, adjacent, surround, use);
                k++;
            }
        }
        this.point = this.point_connect_corners(this.point_fillin_corners(this.fix_points(point)));
    }

    nextline(centerlist) {
        var n = centerlist.length;
        var newlist = [];
        for (var j = 0; j < n; j++) {
            if (centerlist[j] < 2 * (this.n0) ** 2 && newlist.indexOf(this.point[centerlist[j]].adjacent[2]) === -1) {
                newlist.push(this.point[centerlist[j]].adjacent[2]);
            } else if (centerlist[j] > 2 * (this.n0) ** 2) {
                for (var k = 0; k < 3; k++) {
                    if (newlist.indexOf(this.point[centerlist[j]].adjacent[k]) === -1 && this.point[this.point[centerlist[j]].adjacent[k]].y >= this.point[centerlist[j]].y) {
                        newlist.push(this.point[centerlist[j]].adjacent[k]);
                    }
                }
            }
        }
        return newlist;
    }

    reset_frame() {

        var cut_corners = this.space[1];
        this.create_point();
        this.space = [INPUT.nb_space1];
        var centerlists = [[this.top_n + 2 * this.n0 * this.space[0]]];
        this.cursol = this.centerlist[0];
        this.cursolS = 0;
        for (var j = 0; j < (this.nx - 1 - 3 * this.space[0]) * 2; j++) {
            var newcl = this.nextline(centerlists[centerlists.length - 1]);
            var linesleft = (this.nx - 1 - 3 * this.space[0]) * 2 - j;
            if ((j % 2 == 1) && (linesleft < 2 * cut_corners)) {
                newcl.shift();
                newcl.pop();
            }
            centerlists.push(newcl);
        }
        for (var j = 0; j < 2 * cut_corners - 1; j++) {
            centerlists.shift();
        }

        this.centerlist = centerlists.reduce((acc, x) => acc.concat(x), []);
        this.search_center();
        this.center_n0 = this.center_n;
        this.canvasxy_update();
        this.canvas_size_setting();
        this.point_move((this.canvasx * 0.5 - this.point[this.center_n].x + 0.5), (this.canvasy * 0.5 - this.point[this.center_n].y + 0.5), this.theta);
        this.make_frameline();
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2, 3, 4];
                }
                break;
            case "number":
                if (submode === "3") {
                    type = [6];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2, 3, 4];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2, 3, 4];
                } else if (submode === "5") {
                    type = [0, 2, 3, 4];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2, 3, 4];
                } else if (submode === "6") {
                    type = [1, 2, 3, 4];
                } else {
                    type = [1];
                }
                break;
            case "wall":
                if (this.drawing) {
                    type = [this.point[this.last].type];
                } else {
                    type = [2, 3, 4];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2, 3, 4];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2, 3, 4];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2, 3, 4];
                        break;
                    case "mines":
                        type = [0, 1, 2, 3, 4];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    rotate_left() {
        this.rotate_grid(-30);
    }

    rotate_right() {
        this.rotate_grid(30);
    }

    direction_arrow8(x, y, x0, y0) {
        var angle = Math.atan2(y - y0, x - x0) * 360 / 2 / Math.PI + 180;
        if (this.reflect[0] === -1) {
            angle = (180 - angle + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            angle = (360 - angle + 360) % 360;
        }
        angle = (angle - this.theta + 360) % 360;
        angle -= 180;
        var a;
        if (angle < -150 || angle > 150) {
            a = 2;
        } else if (angle > -150 && angle < -90) {
            a = 0;
        } else if (angle > -90 && angle < -30) {
            a = 1;
        } else if (angle > -30 && angle < 30) {
            a = 3;
        } else if (angle > 30 && angle < 90) {
            a = 5;
        } else if (angle > 90 && angle < 150) {
            a = 4;
        }
        return a;
    }

}

class Puzzle_pyramid extends Puzzle {
    constructor(nx, ny, size) {
        //盤面情報
        super('pyramid');
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx + 4;
        this.ny0 = this.ny + 4;
        this.margin = -1; //for arrow of number pointing outside of the grid

        this.top_n = parseInt(this.nx0 * 2.5);
        this.sudoku = [0, 0, 0, 0]; // This is for sudoku settings
        this.width0 = this.nx + 1;
        this.height0 = this.ny + 1;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [
            INPUT.nb_space1
        ];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 6,
            "arrow_cross": 6,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 6,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        var k = 0;
        var nx = this.nx0;
        var ny = this.ny0;
        var adjacent, surround, type, use;
        var vertex_start, vertex_end;
        var point = [];
        this.corner_table = [];
        //center
        type = 0;
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - nx - 1 + j % 2, k - nx + j % 2, k - 1, k + 1, k + nx - 1 + j % 2, k + nx + j % 2];
                surround = [k + nx * ny - 1, k + 2 * nx * ny - nx - 1 + j % 2, k + nx * ny, k + 2 * nx * ny, k + nx * ny + nx - 1 + j % 2, k + 2 * nx * ny - 1];
                point[k] = new Point((i + 0.5 + (j % 2) * 0.5) * this.size, (j + 0.5) * this.size, type, adjacent, surround, use);
                k++;
            }
        }
        vertex_start = k;
        //vertex
        type = 1;
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k + nx * ny - nx - 1 + j % 2, k + nx * ny - nx + j % 2, k + nx * ny];
                surround = [k + nx * ny - 2 * nx]; //for wall
                point[k] = new Point(point[i + j * nx].x + 0.5 * this.size, point[i + j * nx].y - 0.5 * this.size, type, adjacent, surround, use);
                k++;
            }
        }
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [k - nx * ny, k - nx * ny + nx - 1 + j % 2, k - nx * ny + nx + j % 2];
                surround = [k - nx * ny + 2 * nx]; //for wall
                point[k] = new Point(point[i + j * nx].x + 0.5 * this.size, point[i + j * nx].y + 0.5 * this.size, type, adjacent, surround, use);
                k++;
            }
        }
        vertex_end = k;
        //centervertex
        type = 2;
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [];
                surround = [k - 1, k + 1]; //for wall
                point[k] = new Point(point[i + j * nx].x + 0.5 * this.size, point[i + j * nx].y, type, adjacent, surround, use);
                point[i + j * nx].neighbor.push(k);
                point[i + 1 + j * nx].neighbor.push(k);
                k++;
            }
        }

        type = 3;
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                adjacent = [];
                surround = [];
                point[k] = new Point(point[i + j * nx].x - 0.25 * this.size, point[i + j * nx].y + 0.5 * this.size, type, adjacent, surround, use);
                point[i + j * nx].neighbor.push(k);
                for (let num = 0; num < point[i + j * nx].adjacent.length; num++) {
                    if (!!point[point[i + j * nx].adjacent[num]]) {
                        if (point[point[i + j * nx].adjacent[num]].x < point[i + j * nx].x && point[point[i + j * nx].adjacent[num]].y > point[i + j * nx].y) 
                            point[point[i + j * nx].adjacent[num]].neighbor.push(k); 
                    }
                }
                k++;
                adjacent = [];
                surround = [];
                point[k] = new Point(point[i + j * nx].x + 0.25 * this.size, point[i + j * nx].y + 0.5 * this.size, type, adjacent, surround, use);
                point[i + j * nx].neighbor.push(k);
                for (let num = 0; num < point[i + j * nx].adjacent.length; num++) {
                    if (!!point[point[i + j * nx].adjacent[num]]) {
                        if (point[point[i + j * nx].adjacent[num]].x > point[i + j * nx].x && point[point[i + j * nx].adjacent[num]].y > point[i + j * nx].y) 
                            point[point[i + j * nx].adjacent[num]].neighbor.push(k); 
                    }
                }
                k++;
            }
        }

        //  corner
        var r = 0.25;
        type = 4;
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                surround = [];
                adjacent = [];
                point[k] = new Point(point[i + j * nx].x - r * this.size, point[i + j * nx].y - r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * nx].x + r * this.size, point[i + j * nx].y - r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * nx].x - r * this.size, point[i + j * nx].y + r * this.size, type, adjacent, surround, use);
                k++;
                point[k] = new Point(point[i + j * nx].x + r * this.size, point[i + j * nx].y + r * this.size, type, adjacent, surround, use);
                k++;
            }
        }
        type = 6;
        for (var i = vertex_start; i < vertex_end; i++) {
            surround = [];
            adjacent = [];
            point[k] = new Point(point[i].x, (1 - r) * point[i].y + r * point[point[i].surround[0]].y, type, adjacent, surround, Math.min(point[i].use, point[point[i].surround[0]].use));
            k++;
        }
        /*
        //  compass
        var r = 0.3;
        type = 5;
        for (var j=0; j<ny; j++){
          for (var i=0; i<nx; i++){
            if(i===0||i===nx-1||j===0||j===ny-1){use=-1;}else{use=1;}
            adjacent = [];
            surround = [];
            point[k] = new Point(point[i+j*nx].x-0*this.size,point[i+j*nx].y-r*this.size,type,adjacent,surround,use);
            k++;
            point[k] = new Point(point[i+j*nx].x+r*this.size,point[i+j*nx].y-0*this.size,type,adjacent,surround,use);
            k++;
            point[k] = new Point(point[i+j*nx].x-r*this.size,point[i+j*nx].y+0*this.size,type,adjacent,surround,use);
            k++;
            point[k] = new Point(point[i+j*nx].x+0*this.size,point[i+j*nx].y+r*this.size,type,adjacent,surround,use);
            k++;
          }
        }
        */
        this.types = [[0], [1], [2, 3], [4, 6], []];
        this.point = this.point_connect_corners(this.point_fillin_corners(this.fix_points(point)));
    }

    listappend(centerlist) {
        var n = centerlist.length;
        for (var j = 0; j < n; j++) {
            for (let k = 0; k < this.point[centerlist[j]].adjacent.length; k++) {
                if (this.point[centerlist[j]].y < this.point[this.point[centerlist[j]].adjacent[k]].y) {
                    if (centerlist.indexOf(this.point[centerlist[j]].adjacent[k]) === -1) {
                        centerlist.push(this.point[centerlist[j]].adjacent[k])
                    }
                }
            }
        }
        return centerlist;
    }

    reset_frame() {
        this.create_point();
        this.space = [INPUT.nb_space1];

        this.centerlist = [this.top_n + this.nx0 * 2 * this.space[0]];
        for (var j = 0; j < this.nx - 1 - 2 * this.space[0]; j++) {
            this.centerlist = this.listappend(this.centerlist);
        }

        this.search_center();
        this.center_n0 = this.center_n;
        this.canvasxy_update();
        this.canvas_size_setting();
        this.point_move((this.canvasx * 0.5 - this.point[this.center_n].x + 0.5), (this.canvasy * 0.5 - this.point[this.center_n].y + 0.5), this.theta);
        this.make_frameline();
        this.cursol = this.centerlist[0];
        this.cursolS = 6 * (this.nx0) * (this.ny0) + 10 * (this.nx0) - 4;
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2, 3];
                }
                break;
            case "number":
                if (submode === "3") {
                    type = [4];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2, 3];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2, 3];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2, 3];
                } else {
                    type = [1];
                }
                break;
            case "wall":
                if (this.drawing) {
                    type = [this.point[this.last].type];
                } else {
                    type = [1, 2];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0];
                }
                break;
            case "cage":
                case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [4, 6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2, 3];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2, 3];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2, 3];
                        break;
                    case "mines":
                        type = [0, 1, 2, 3];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    rotate_left() {
        this.rotate_grid(-90, false);
    }

    rotate_right() {
        this.rotate_grid(90, false);
    }

    direction_arrow8(x, y, x0, y0) {
        var angle = Math.atan2(y - y0, x - x0) * 360 / 2 / Math.PI + 180;
        if (this.reflect[0] === -1) {
            angle = (180 - angle + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            angle = (360 - angle + 360) % 360;
        }
        angle = (angle - this.theta + 360) % 360;
        angle -= 180;
        var a;
        if (angle < -150 || angle > 150) {
            a = 2;
        } else if (angle > -150 && angle < -90) {
            a = 0;
        } else if (angle > -90 && angle < -30) {
            a = 1;
        } else if (angle > -30 && angle < 30) {
            a = 3;
        } else if (angle > 30 && angle < 90) {
            a = 5;
        } else if (angle > 90 && angle < 150) {
            a = 4;
        }
        return a;
    }

}

class Puzzle_truncated_square extends Puzzle {
    constructor(nx, ny, size) {
        //盤面情報
        super('truncated_square');
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx + 2;
        this.ny0 = this.ny * 2 + 2;
        this.margin = -1; //for arrow of number pointing outside of the grid
        this.sudoku = [0, 0, 0, 0]; // This is for sudoku settings
        this.width0 = this.nx + 6;
        this.height0 = this.ny;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 4,
            "arrow_cross": 4,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        var k = 0,
            k0;
        var nx = this.nx0;
        var ny = this.ny0;
        var r;
        var adjacent, surround, type, use, neighbor;
        var point = [];
        adjacent = [];
        surround = [];
        neighbor = [];
        //center
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                k0 = k;
                type = 0;
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                point[k] = new Point(((i * 2 + (j % 2)) + 0.5) * this.size, (j + 0.5) * this.size, type, adjacent, surround, use, neighbor, [], 0);
                k++;
                point[k] = new Point(((i * 2 + (j % 2)) + 1.5) * this.size, (j + 0.5) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;

                type = 1;
                r = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
                for (var m = 0; m < 8; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 45 + 22.5)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 45 + 22.5)), type, adjacent, surround, use, neighbor);
                    point[k0].surround = point[k0].surround.concat([k]); //pushやspliceだと全てのpointが更新されてしまう
                    k++;
                }
                r = Math.sqrt(2) - 1;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 45)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 45)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    k++;
                }

                type = 2;
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 8; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 8 * m), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 8 * m), type, adjacent, surround, use, neighbor);
                    point[k0].neighbor = point[k0].neighbor.concat([k]); //pushやspliceだとpointが全て更新されてしまう
                    if (m === 0) {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 5].neighbor = point[k - 5].neighbor.concat([k]);
                    } else {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 13].neighbor = point[k - 13].neighbor.concat([k]);
                    }
                    k++;
                }
                r = 1 - 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 4 * m), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 4 * m), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].neighbor = point[k0 + 1].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 9].neighbor = point[k - 9].neighbor.concat([k]);
                    } else {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 13].neighbor = point[k - 13].neighbor.concat([k]);
                    }
                    k++;
                }
            }
        }
        // 重複判定
        var renumber = new Array(point.length);
        for (var i = 0; i < point.length; i++) {
            if (!point[i]) {
                continue;
            }
            ;
            if (typeof renumber[i] !== "undefined") {
                continue;
            }
            ;
            renumber[i] = i;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j]) {
                    continue;
                }
                ;
                if ((point[i].x - point[j].x) ** 2 + (point[i].y - point[j].y) ** 2 < 0.01) {
                    renumber[j] = i;
                }
            }
        }
        //surround,neighbor置換
        for (var k = 0; k < point.length; k++) {
            if (!point[k]) {
                continue;
            }
            ;
            for (var n = 0; n < point[k].surround.length; n++) {
                let j = point[k].surround[n];
                let i = renumber[j];
                if (i != j) {
                    point[k].surround.splice(n, 1, i);
                }
            }
            for (var n = 0; n < point[k].neighbor.length; n++) {
                let j = point[k].neighbor[n];
                let i = renumber[j];
                if (i != j) {
                    if (point[k].neighbor.indexOf(i) === -1) {
                        point[k].neighbor.splice(n, 1, i); //無ければ置き換え
                    } else {
                        point[k].neighbor.splice(n, 1); //あったら削除
                    }
                }
            }
        }
        for (var j = 0; j < point.length; j++) {
            if (!point[j]) {
                continue;
            }
            ;
            let i = renumber[j];
            if (i == j) {
                continue;
            }
            ;
            if (typeof i === "undefined") {
                continue;
            }
            ;
            for (var n = 0; n < point[j].neighbor.length; n++) { //削除された点のneighborを移し替え
                if (point[i].neighbor.indexOf(point[j].neighbor[n]) === -1) {
                    point[i].neighbor = point[i].neighbor.concat([point[j].neighbor[n]]);
                }
            }
            if (point[i].use === -1 && point[j].use === 1) {
                point[i].use = 1;
            }
            ;
            delete point[j];
            //置換ここまで
        }
        // adjacent作成
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 0) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 1) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 1) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        this.point = this.point_connect_corners(this.create_corners(this.fix_points(point), 0.25, this.fix_points(point).length + 1)[0]);
    }

    reset_frame() {
        this.create_point();
        this.space = [];

        this.centerlist = [];
        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].use === 1 && this.point[i].type === 0) {
                this.centerlist.push(i);
            }
        }
        this.search_center();
        this.width_c = this.width;
        this.height_c = this.height;
        this.center_n0 = this.center_n;
        this.canvasxy_update();
        this.canvas_size_setting();
        this.point_move((this.canvasx * 0.5 - this.point[this.center_n].x + 0.5), (this.canvasy * 0.5 - this.point[this.center_n].y + 0.5), this.theta);

        this.make_frameline();
        this.cursol = this.centerlist[0];
        this.cursolS = 4 * (this.nx0) * (this.ny0) + 4 + 4 * (this.nx0);

    }

    search_center() {
        var xmax = 0,
            xmin = 1e5;
        var ymax = 0,
            ymin = 1e5;
        for (var i of this.centerlist) {
            if (this.point[i].x > xmax) {
                xmax = this.point[i].x;
            }
            if (this.point[i].x < xmin) {
                xmin = this.point[i].x;
            }
            if (this.point[i].y > ymax) {
                ymax = this.point[i].y;
            }
            if (this.point[i].y < ymin) {
                ymin = this.point[i].y;
            }
        }
        var x = (xmax + xmin) / 2;
        var y = (ymax + ymin) / 2;
        this.width = (xmax - xmin) / this.size + 2.5;
        this.height = (ymax - ymin) / this.size + 2.5;

        var min0, min = 10e6;
        var num = 0;
        for (var i in this.point) {
            min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
            if (min0 < min) {
                min = min0;
                num = i;
            }
        }
        this.center_n = parseInt(num);
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [4];
                } else if (submode === "9") {
                    type = [5];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "wall":
                if (this.drawing) {
                    type = [this.point[this.last].type];
                } else {
                    type = [2];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2];
                        break;
                    case "mines":
                        type = [0, 1, 2];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 0) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 0 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

    rotate_left() {
        this.rotate_grid(-45, false);
    }

    rotate_right() {
        this.rotate_grid(45, false);
    }

    direction_arrow8(x, y, x0, y0) {
        var angle = Math.atan2(y - y0, x - x0) * 360 / 2 / Math.PI + 180;
        if (this.reflect[0] === -1) {
            angle = (180 - angle + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            angle = (360 - angle + 360) % 360;
        }
        angle = (angle - this.theta + 360) % 360;
        angle -= 180;
        var a;
        if (angle < -157.5 || angle > 157.5) {
            a = 1;
        } else if (angle > -157.5 && angle < -112.5) {
            a = 4;
        } else if (angle > -112.5 && angle < -67.5) {
            a = 0;
        } else if (angle > -67.5 && angle < -22.5) {
            a = 5;
        } else if (angle > -22.5 && angle < 22.5) {
            a = 2;
        } else if (angle > 22.5 && angle < 67.5) {
            a = 7;
        } else if (angle > 67.5 && angle < 112.5) {
            a = 3;
        } else if (angle > 112.5 && angle < 157.5) {
            a = 6;
        }
        return a;
    }

    rotate_theta(th) {
        th = (th + this.theta);
        if (this.reflect[0] === -1) {
            th = (180 - th + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            th = (360 - th + 360) % 360;
        }
        th = th / 180 * Math.PI;
        return th;
    }

}

class Puzzle_tetrakis_square extends Puzzle_truncated_square {
    constructor(nx, ny, size) {
        // Board Information
        super("tetrakis_square");
        this.gridtype = 'tetrakis_square';
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx + 2;
        this.ny0 = this.ny * 2 + 2;
        this.margin = -1; //for arrow of number pointing outside of the grid

        this.width0 = this.nx + 6;
        this.height0 = this.ny;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 4,
            "arrow_cross": 4,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        var k = 0,
            k0;
        var nx = this.nx0;
        var ny = this.ny0;
        var r;
        var adjacent, surround, type, use, neighbor;
        var point = [];
        adjacent = [];
        surround = [];
        neighbor = [];
        //center
        for (var i = 0; i < nx; i++) {
            for (var j = 0; j < ny; j++) {
                k0 = k;
                type = 1;
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                point[k] = new Point(((i * 2 + (j % 2)) + 0.5) * this.size, (j + 0.5) * this.size, type, adjacent, surround, use, neighbor, [], 0);
                k++;
                point[k] = new Point(((i * 2 + (j % 2)) + 1.5) * this.size, (j + 0.5) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;

                type = 0;
                r = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
                for (var m = 0; m < 8; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 45 + 22.5)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 45 + 22.5)), type, adjacent, surround, use, neighbor);
                    point[k0].surround = point[k0].surround.concat([k]); //pushやspliceだと全てのpointが更新されてしまう
                    point[k].surround = point[k].surround.concat([k0]);
                    k++;
                }
                r = Math.sqrt(2) - 1;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 45)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 45)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 1]);
                    k++;
                }

                //type = 2-4;
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 8; m++) {
                    if (m % 2 === 0) {
                        type = 2;
                    } else {
                        type = 3;
                    }
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 8 * m), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 8 * m), type, adjacent, surround, use, neighbor);
                    point[k0].neighbor = point[k0].neighbor.concat([k]); //pushやspliceだとpointが全て更新されてしまう
                    if (m === 0) {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 5].neighbor = point[k - 5].neighbor.concat([k]);
                    } else {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 13].neighbor = point[k - 13].neighbor.concat([k]);
                    }
                    k++;
                }
                type = 2;
                r = 1 - 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 4 * m), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 4 * m), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].neighbor = point[k0 + 1].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 9].neighbor = point[k - 9].neighbor.concat([k]);
                    } else {
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                        point[k - 13].neighbor = point[k - 13].neighbor.concat([k]);
                    }
                    k++;
                }
                type = 4;
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 4 * m), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 4 * m), type, adjacent, surround, use, neighbor);
                    k++;
                }
            }
        }
        // 重複判定
        var renumber = new Array(point.length);
        for (var i = 0; i < point.length; i++) {
            if (!point[i]) {
                continue;
            }
            ;
            if (typeof renumber[i] !== "undefined") {
                continue;
            }
            ;
            renumber[i] = i;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j]) {
                    continue;
                }
                ;
                if ((point[i].x - point[j].x) ** 2 + (point[i].y - point[j].y) ** 2 < 0.01) {
                    renumber[j] = i;
                }
            }
        }
        //surround,neighbor置換
        for (var k = 0; k < point.length; k++) {
            if (!point[k]) {
                continue;
            }
            ;
            for (var n = 0; n < point[k].surround.length; n++) {
                let j = point[k].surround[n];
                let i = renumber[j];
                if (i != j) {
                    point[k].surround.splice(n, 1, i);
                }
            }
            for (var n = 0; n < point[k].neighbor.length; n++) {
                let j = point[k].neighbor[n];
                let i = renumber[j];
                if (i != j) {
                    if (point[k].neighbor.indexOf(i) === -1) {
                        point[k].neighbor.splice(n, 1, i); //無ければ置き換え
                    } else {
                        point[k].neighbor.splice(n, 1); //あったら削除
                    }
                }
            }
        }
        for (var j = 0; j < point.length; j++) {
            if (!point[j]) {
                continue;
            }
            ;
            let i = renumber[j];
            if (i == j) {
                continue;
            }
            ;
            if (typeof i === "undefined") {
                continue;
            }
            ;
            for (var n = 0; n < point[j].surround.length; n++) { //削除された点のsurroundを移し替え
                if (point[i].surround.indexOf(point[j].surround[n]) === -1) {
                    point[i].surround = point[i].surround.concat([point[j].surround[n]]);
                }
            }
            for (var n = 0; n < point[j].neighbor.length; n++) { //削除された点のneighborを移し替え
                if (point[i].neighbor.indexOf(point[j].neighbor[n]) === -1) {
                    point[i].neighbor = point[i].neighbor.concat([point[j].neighbor[n]]);
                }
            }
            delete point[j];
            //置換ここまで
        }
        // adjacent作成
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 0) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 1) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 1) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        //use更新
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0 || point[i].use === -1) {
                continue;
            }
            ;
            for (var k = 0; k < point[i].neighbor.length; k++) {
                point[point[i].neighbor[k]].use = 1;
            }
            for (var k = 0; k < point[i].surround.length; k++) {
                point[point[i].surround[k]].use = 1;
            }
        }
        this.point = this.point_connect_corners(this.create_corners(this.fix_points(point), 0.25, this.fix_points(point).length + 1)[0]);
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 3, 4];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [5];
                } else if (submode === "9") {
                    type = [6];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 3, 4];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [3, 4];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2, 3];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [3, 4];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 3, 4];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 3, 4];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 3, 4];
                        break;
                    case "mines":
                        type = [0, 1, 3, 4];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 1) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 1 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

}

class Puzzle_snub_square extends Puzzle_truncated_square {
    constructor(nx, ny, size) {
        //盤面情報
        super("snub_square");
        this.gridtype = 'snub_square';
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx + 2;
        this.ny0 = this.ny + 2;
        this.margin = -1; //for arrow of number pointing outside of the grid

        this.width0 = this.nx + 6;
        this.height0 = this.ny + 6;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 4,
            "arrow_cross": 4,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        var k = 0,
            k0;
        var nx = this.nx0;
        var ny = this.ny0;
        var r;
        var adjacent, surround, type, use, neighbor;
        var point = [];
        adjacent = [];
        surround = [];
        neighbor = [];
        //center
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                var offsetx = i * (1 + 0.5 * Math.sqrt(3)) + j * 0.5 + 0.5;
                var offsety = j * (1 + 0.5 * Math.sqrt(3)) - i * 0.5 + 0.5

                k0 = k;
                type = 0;
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                point[k] = new Point(offsetx * this.size, (offsety) * this.size, type, adjacent, surround, use, neighbor, [], 0);
                k++;
                point[k] = new Point((offsetx + 0.5 + Math.sqrt(3) / 6) * this.size, (offsety) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx) * this.size, (offsety + 0.5 + Math.sqrt(3) / 6) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.5) * this.size, (offsety + 0.5 + Math.sqrt(3) / 3) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.75 + Math.sqrt(3) / 4) * this.size, (offsety + 0.25 + Math.sqrt(3) / 4) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.5 + Math.sqrt(3) / 3) * this.size, (offsety - 0.5) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;

                type = 1;
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 45)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 45)), type, adjacent, surround, use, neighbor);
                    point[k0].surround = point[k0].surround.concat([k]); //pushやspliceだと全てのpointが更新されてしまう
                    point[k].surround = point[k].surround.concat([k0]);
                    k++;
                }
                r = Math.sqrt(3) / 3;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 1]);
                    k++;
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 90)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 90)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].surround = point[k0 + 2].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 2]);
                    k++;
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 30)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].surround = point[k0 + 3].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 3]);
                    k++;
                }
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 15)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 15)), type, adjacent, surround, use, neighbor);
                    point[k0 + 4].surround = point[k0 + 4].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 4]);
                    k++;
                }
                r = Math.sqrt(3) / 3;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 60)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].surround = point[k0 + 5].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 5]);
                    k++;
                }

                type = 2;
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 0)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0].neighbor = point[k0].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 17].neighbor = point[k - 17].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    } else {
                        point[k - 21].neighbor = point[k - 21].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    }
                    k++;
                }
                r = Math.sqrt(3) / 6;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 60)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].neighbor = point[k0 + 1].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 30)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].neighbor = point[k0 + 2].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 90)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 90)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].neighbor = point[k0 + 3].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                }
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 60)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 4].neighbor = point[k0 + 4].neighbor.concat([k]);
                    if (m === 3) {
                        point[k - 17].neighbor = point[k - 17].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    } else {
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    }
                    k++;
                }
                r = Math.sqrt(3) / 6;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].neighbor = point[k0 + 5].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                }
            }
        }
        // 重複判定
        var renumber = new Array(point.length);
        for (var i = 0; i < point.length; i++) {
            if (!point[i]) {
                continue;
            }
            ;
            if (typeof renumber[i] !== "undefined") {
                continue;
            }
            ;
            renumber[i] = i;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j]) {
                    continue;
                }
                ;
                if ((point[i].x - point[j].x) ** 2 + (point[i].y - point[j].y) ** 2 < 0.01) {
                    renumber[j] = i;
                }
            }
        }
        //surround,neighbor置換
        for (var k = 0; k < point.length; k++) {
            if (!point[k]) {
                continue;
            }
            ;
            for (var n = 0; n < point[k].surround.length; n++) {
                let j = point[k].surround[n];
                let i = renumber[j];
                if (i != j) {
                    point[k].surround.splice(n, 1, i);
                }
            }
            for (var n = 0; n < point[k].neighbor.length; n++) {
                let j = point[k].neighbor[n];
                let i = renumber[j];
                if (i != j) {
                    if (point[k].neighbor.indexOf(i) === -1) {
                        point[k].neighbor.splice(n, 1, i); //無ければ置き換え
                    } else {
                        point[k].neighbor.splice(n, 1); //あったら削除
                    }
                }
            }
        }
        for (var j = 0; j < point.length; j++) {
            if (!point[j]) {
                continue;
            }
            ;
            let i = renumber[j];
            if (i == j) {
                continue;
            }
            ;
            if (typeof i === "undefined") {
                continue;
            }
            ;
            for (var n = 0; n < point[j].surround.length; n++) { //削除された点のsurroundを移し替え
                if (point[i].surround.indexOf(point[j].surround[n]) === -1) {
                    point[i].surround = point[i].surround.concat([point[j].surround[n]]);
                }
            }
            for (var n = 0; n < point[j].neighbor.length; n++) { //削除された点のneighborを移し替え
                if (point[i].neighbor.indexOf(point[j].neighbor[n]) === -1) {
                    point[i].neighbor = point[i].neighbor.concat([point[j].neighbor[n]]);
                }
            }
            delete point[j];
            //置換ここまで
        }
        // adjacent作成
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 0) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 1) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 1) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        //use更新
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0 || point[i].use === -1) {
                continue;
            }
            ;
            for (var k = 0; k < point[i].neighbor.length; k++) {
                point[point[i].neighbor[k]].use = 1;
            }
            for (var k = 0; k < point[i].surround.length; k++) {
                point[point[i].surround[k]].use = 1;
            }
        }
        this.point = this.point_connect_corners(this.create_corners(this.fix_points(point), 0.25, this.fix_points(point).length + 1)[0]);
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [5];
                } else if (submode === "9") {
                    type = [6];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2];
                        break;
                    case "mines":
                        type = [0, 1, 2];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 1) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 1 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

    rotate_left() {
        this.rotate_grid(-30, false);
    }

    rotate_right() {
        this.rotate_grid(30, false);
    }

}

class Puzzle_cairo_pentagonal extends Puzzle_truncated_square {
    constructor(nx, ny, size) {
        //盤面情報
        super("cairo_pentagonal");
        this.gridtype = "cairo_pentagonal";
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx + 2;
        this.ny0 = this.ny + 2;
        this.margin = -1; //for arrow of number pointing outside of the grid

        this.width0 = this.nx + 6;
        this.height0 = this.ny + 6;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 4,
            "arrow_cross": 4,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        var k = 0,
            k0;
        var nx = this.nx0;
        var ny = this.ny0;

        var r;
        var adjacent, surround, type, use, neighbor;
        var point = [];
        adjacent = [];
        surround = [];
        neighbor = [];
        //center
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                var offsetx = i * (1 + 0.5 * Math.sqrt(3)) + j * 0.5 + 0.5;
                var offsety = j * (1 + 0.5 * Math.sqrt(3)) - i * 0.5 + 0.5

                k0 = k;
                type = 1;
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                point[k] = new Point(offsetx * this.size, (offsety) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.5 + Math.sqrt(3) / 6) * this.size, (offsety) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx) * this.size, (offsety + 0.5 + Math.sqrt(3) / 6) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.5) * this.size, (offsety + 0.5 + Math.sqrt(3) / 3) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.75 + Math.sqrt(3) / 4) * this.size, (offsety + 0.25 + Math.sqrt(3) / 4) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.5 + Math.sqrt(3) / 3) * this.size, (offsety - 0.5) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;

                type = 0;
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 45)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 45)), type, adjacent, surround, use, neighbor);
                    point[k0].surround = point[k0].surround.concat([k]); //pushやspliceだと全てのpointが更新されてしまう
                    point[k].surround = point[k].surround.concat([k0]);
                    k++;
                }
                r = Math.sqrt(3) / 3;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 1]);
                    k++;
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 90)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 90)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].surround = point[k0 + 2].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 2]);
                    k++;
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 30)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].surround = point[k0 + 3].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 3]);
                    k++;
                }
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    if (m === 0) {
                        var type2 = 1;
                    } else {
                        var type2 = 0;
                    }
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 15)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 15)), type, adjacent, surround, use, neighbor, [], type2);
                    point[k0 + 4].surround = point[k0 + 4].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 4]);
                    k++;
                }
                r = Math.sqrt(3) / 3;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 60)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].surround = point[k0 + 5].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 5]);
                    k++;
                }

                type = 2;
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 0)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0].neighbor = point[k0].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 17].neighbor = point[k - 17].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    } else {
                        point[k - 21].neighbor = point[k - 21].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    }
                    k++;
                }
                r = Math.sqrt(3) / 6;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 60)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].neighbor = point[k0 + 1].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 30)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].neighbor = point[k0 + 2].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 90)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 90)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].neighbor = point[k0 + 3].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                }
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 60)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 4].neighbor = point[k0 + 4].neighbor.concat([k]);
                    if (m === 3) {
                        point[k - 17].neighbor = point[k - 17].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    } else {
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                    }
                    k++;
                }
                r = Math.sqrt(3) / 6;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].neighbor = point[k0 + 5].neighbor.concat([k]);
                    if (m === 2) {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                    } else {
                        point[k - 20].neighbor = point[k - 20].neighbor.concat([k]);
                        point[k - 19].neighbor = point[k - 19].neighbor.concat([k]);
                    }
                    k++;
                }
            }
        }
        // 重複判定
        var renumber = new Array(point.length);
        for (var i = 0; i < point.length; i++) {
            if (!point[i]) {
                continue;
            }
            ;
            if (typeof renumber[i] !== "undefined") {
                continue;
            }
            ;
            renumber[i] = i;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j]) {
                    continue;
                }
                ;
                if ((point[i].x - point[j].x) ** 2 + (point[i].y - point[j].y) ** 2 < 0.01) {
                    renumber[j] = i;
                }
            }
        }
        //surround,neighbor置換
        for (var k = 0; k < point.length; k++) {
            if (!point[k]) {
                continue;
            }
            ;
            for (var n = 0; n < point[k].surround.length; n++) {
                let j = point[k].surround[n];
                let i = renumber[j];
                if (i != j) {
                    point[k].surround.splice(n, 1, i);
                }
            }
            for (var n = 0; n < point[k].neighbor.length; n++) {
                let j = point[k].neighbor[n];
                let i = renumber[j];
                if (i != j) {
                    if (point[k].neighbor.indexOf(i) === -1) {
                        point[k].neighbor.splice(n, 1, i); //無ければ置き換え
                    } else {
                        point[k].neighbor.splice(n, 1); //あったら削除
                    }
                }
            }
        }
        for (var j = 0; j < point.length; j++) {
            if (!point[j]) {
                continue;
            }
            ;
            let i = renumber[j];
            if (i == j) {
                continue;
            }
            ;
            if (typeof i === "undefined") {
                continue;
            }
            ;
            for (var n = 0; n < point[j].surround.length; n++) { //削除された点のsurroundを移し替え
                if (point[i].surround.indexOf(point[j].surround[n]) === -1) {
                    point[i].surround = point[i].surround.concat([point[j].surround[n]]);
                }
            }
            for (var n = 0; n < point[j].neighbor.length; n++) { //削除された点のneighborを移し替え
                if (point[i].neighbor.indexOf(point[j].neighbor[n]) === -1) {
                    point[i].neighbor = point[i].neighbor.concat([point[j].neighbor[n]]);
                }
            }
            delete point[j];
            //置換ここまで
        }
        // adjacent作成
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 0) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 1) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 1) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        //use更新
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0 || point[i].use === -1) {
                continue;
            }
            ;
            for (var k = 0; k < point[i].neighbor.length; k++) {
                point[point[i].neighbor[k]].use = 1;
            }
            for (var k = 0; k < point[i].surround.length; k++) {
                point[point[i].surround[k]].use = 1;
            }
        }
        //surround並び替え
        var s0;
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0 || point[i].use === -1) {
                continue;
            }
            ;
            if (point[i].type2 === 0) {
                s0 = point[i].surround[2];
                point[i].surround[2] = point[i].surround[4];
                point[i].surround[4] = s0;
            } else {
                s0 = point[i].surround[3];
                point[i].surround[3] = point[i].surround[4];
                point[i].surround[4] = s0;
                point[i].type2 = 0;
            }
        }
        this.point = point;
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [5];
                } else if (submode === "9") {
                    type = [6];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2];
                        break;
                    case "mines":
                        type = [0, 1, 2];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 1) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 1 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

    rotate_left() {
        this.rotate_grid(-30, false);
    }

    rotate_right() {
        this.rotate_grid(30, false);
    }

}

class Puzzle_iso extends Puzzle_truncated_square {
    constructor(nx, ny, size) {
        //盤面情報
        super("iso");
        this.gridtype = 'iso';
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx;
        this.ny0 = this.ny;
        this.margin = -1; //for arrow of number pointing outside of the grid

        this.width0 = this.nx + 6;
        this.height0 = this.ny + 6;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 6,
            "arrow_cross": 6,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        var k = 0,
            k0;
        var nx = this.nx0;
        var r1, r2, angle;
        var adjacent, surround, type, use, neighbor;
        var point = [];
        adjacent = [];
        surround = [];
        neighbor = [];
        use = 1;
        var offsetx, offsety;
        //center
        for (var j = 0; j < nx; j++) {
            for (var i = 0; i < nx; i++) {

                k0 = k;
                type = 0;
                offsetx = i * 0.5 * Math.sqrt(3) - j * 0.5 * Math.sqrt(3);
                offsety = -i * 0.5 - j * 0.5;
                point[k] = new Point((offsetx) * this.size, (offsety - 0.5) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                offsetx = -j * 0.5 * Math.sqrt(3);
                offsety = i - j * 0.5;
                point[k] = new Point((offsetx - Math.sqrt(3) / 4) * this.size, (offsety + 0.25) * this.size, type, adjacent, surround, use, neighbor, [], 2);
                k++;
                offsetx = j * 0.5 * Math.sqrt(3);
                offsety = i - j * 0.5;
                point[k] = new Point((offsetx + Math.sqrt(3) / 4) * this.size, (offsety + 0.25) * this.size, type, adjacent, surround, use, neighbor, [], 3);
                k++;

                type = 1;
                r1 = 0.5 * Math.sqrt(3);
                r2 = 0.5;
                for (var m = 0; m < 2; m++) {
                    point[k] = new Point(point[k0].x + r1 * this.size * Math.cos(2 * Math.PI / 360 * (m * 180 + 0)), point[k0].y + r1 * this.size * Math.sin(2 * Math.PI / 360 * (m * 180 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0].surround = point[k0].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0]);
                    if (m === 0) {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k + 2]);
                    } else {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k - 2]);
                    }
                    k++;
                    point[k] = new Point(point[k0].x + r2 * this.size * Math.cos(2 * Math.PI / 360 * (m * 180 + 90)), point[k0].y + r2 * this.size * Math.sin(2 * Math.PI / 360 * (m * 180 + 90)), type, adjacent, surround, use, neighbor);
                    point[k0].surround = point[k0].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0]);
                    if (m === 0) {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k + 2]);
                    } else {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k - 2]);
                    }
                    k++;
                }
                for (var m = 0; m < 2; m++) {
                    point[k] = new Point(point[k0 + 1].x + r1 * this.size * Math.cos(2 * Math.PI / 360 * (m * 180 + 60)), point[k0 + 1].y + r1 * this.size * Math.sin(2 * Math.PI / 360 * (m * 180 + 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 1]);
                    if (m === 0) {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k + 2]);
                    } else {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k - 2]);
                    }
                    k++;
                    point[k] = new Point(point[k0 + 1].x + r2 * this.size * Math.cos(2 * Math.PI / 360 * (m * 180 + 150)), point[k0 + 1].y + r2 * this.size * Math.sin(2 * Math.PI / 360 * (m * 180 + 150)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 1]);
                    if (m === 0) {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k + 2]);
                    } else {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k - 2]);
                    }
                    k++;
                }
                for (var m = 0; m < 2; m++) {
                    point[k] = new Point(point[k0 + 2].x + r1 * this.size * Math.cos(2 * Math.PI / 360 * (m * 180 - 60)), point[k0 + 2].y + r1 * this.size * Math.sin(2 * Math.PI / 360 * (m * 180 - 60)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].surround = point[k0 + 2].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 2]);
                    if (m === 0) {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k + 2]);
                    } else {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k - 2]);
                    }
                    k++;
                    point[k] = new Point(point[k0 + 2].x + r2 * this.size * Math.cos(2 * Math.PI / 360 * (m * 180 + 30)), point[k0 + 2].y + r2 * this.size * Math.sin(2 * Math.PI / 360 * (m * 180 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].surround = point[k0 + 2].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 2]);
                    if (m === 0) {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k + 2]);
                    } else {
                        point[k].adjacent_dia = point[k].adjacent_dia.concat([k - 2]);
                    }
                    k++;
                }

                type = 2;
                r1 = 0.5;
                angle = [30, 150, 210, 330];
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0].x + r1 * this.size * Math.cos(2 * Math.PI / 360 * angle[m]), point[k0].y + r1 * this.size * Math.sin(2 * Math.PI / 360 * angle[m]), type, adjacent, surround, use, neighbor);
                    point[k0].neighbor = point[k0].neighbor.concat([k]);
                    if (m === 3) {
                        point[k - 15].neighbor = point[k - 15].neighbor.concat([k]);
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                    } else {
                        point[k - 11].neighbor = point[k - 11].neighbor.concat([k]);
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                    }
                    k++;
                }
                angle = [30, 90, 210, 270];
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r1 * this.size * Math.cos(2 * Math.PI / 360 * angle[m]), point[k0 + 1].y + r1 * this.size * Math.sin(2 * Math.PI / 360 * angle[m]), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].neighbor = point[k0 + 1].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 9].neighbor = point[k - 9].neighbor.concat([k]);
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                    } else {
                        point[k - 13].neighbor = point[k - 13].neighbor.concat([k]);
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                    }
                    k++;
                }
                angle = [-30, 90, 150, 270];
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 2].x + r1 * this.size * Math.cos(2 * Math.PI / 360 * angle[m]), point[k0 + 2].y + r1 * this.size * Math.sin(2 * Math.PI / 360 * angle[m]), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].neighbor = point[k0 + 2].neighbor.concat([k]);
                    if (m === 3) {
                        point[k - 15].neighbor = point[k - 15].neighbor.concat([k]);
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                    } else {
                        point[k - 11].neighbor = point[k - 11].neighbor.concat([k]);
                        point[k - 12].neighbor = point[k - 12].neighbor.concat([k]);
                    }
                    k++;
                }
            }
        }
        // 重複判定
        var renumber = new Array(point.length);
        for (var i = 0; i < point.length; i++) {
            if (!point[i]) {
                continue;
            }
            ;
            if (typeof renumber[i] !== "undefined") {
                continue;
            }
            ;
            renumber[i] = i;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j]) {
                    continue;
                }
                ;
                if ((point[i].x - point[j].x) ** 2 + (point[i].y - point[j].y) ** 2 < 0.01) {
                    renumber[j] = i;
                }
            }
        }
        //surround,neighbor置換
        for (var k = 0; k < point.length; k++) {
            if (!point[k]) {
                continue;
            }
            ;
            for (var n = 0; n < point[k].surround.length; n++) {
                let j = point[k].surround[n];
                let i = renumber[j];
                if (i != j) {
                    point[k].surround.splice(n, 1, i);
                }
            }
            for (var n = 0; n < point[k].neighbor.length; n++) {
                let j = point[k].neighbor[n];
                let i = renumber[j];
                if (i != j) {
                    if (point[k].neighbor.indexOf(i) === -1) {
                        point[k].neighbor.splice(n, 1, i); //無ければ置き換え
                    } else {
                        point[k].neighbor.splice(n, 1); //あったら削除
                    }
                }
            }
            for (var n = 0; n < point[k].adjacent_dia.length; n++) {
                if (point[k].adjacent_dia[n] === j) {
                    point[k].adjacent_dia.splice(n, 1, i);
                }
            }
        }
        for (var j = 0; j < point.length; j++) {
            if (!point[j]) {
                continue;
            }
            ;
            let i = renumber[j];
            if (i == j) {
                continue;
            }
            ;
            if (typeof i === "undefined") {
                continue;
            }
            ;
            for (var n = 0; n < point[j].surround.length; n++) { //削除された点のsurroundを移し替え
                if (point[i].surround.indexOf(point[j].surround[n]) === -1) {
                    point[i].surround = point[i].surround.concat([point[j].surround[n]]);
                }
            }
            for (var n = 0; n < point[j].neighbor.length; n++) { //削除された点のneighborを移し替え
                if (point[i].neighbor.indexOf(point[j].neighbor[n]) === -1) {
                    point[i].neighbor = point[i].neighbor.concat([point[j].neighbor[n]]);
                }
            }
            for (var n = 0; n < point[j].adjacent_dia.length; n++) { //削除された点のadjacent_diaを移し替え
                if (point[i].adjacent_dia.indexOf(point[j].adjacent_dia[n]) === -1) {
                    point[i].adjacent_dia = point[i].adjacent_dia.concat([point[j].adjacent_dia[n]]);
                }
            }
            delete point[j];
            //置換ここまで
        }
        // adjacent作成
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 0) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 1) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 1) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        point = this.fix_points(point);

        this.point = this.point_connect_corners(this.create_corners(point, 0.25, point.length + 1)[0]);
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [5];
                } else if (submode === "9") {
                    type = [6];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2];
                        break;
                    case "mines":
                        type = [0, 1, 2];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 1) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 1 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

    rotate_left() {
        this.rotate_grid(-30, false);
    }

    rotate_right() {
        this.rotate_grid(30, false);
    }

    direction_arrow8(x, y, x0, y0) {
        var angle = Math.atan2(y - y0, x - x0) * 360 / 2 / Math.PI + 180;
        if (this.reflect[0] === -1) {
            angle = (180 - angle + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            angle = (360 - angle + 360) % 360;
        }
        angle = (angle - this.theta + 360) % 360;
        angle -= 180;
        var a;
        if (angle < -120) {
            a = 0;
        } else if (angle > -120 && angle < -60) {
            a = 1;
        } else if (angle > -60 && angle < 0) {
            a = 2;
        } else if (angle > 0 && angle < 60) {
            a = 3;
        } else if (angle > 60 && angle < 120) {
            a = 4;
        } else if (angle > 120) {
            a = 5;
        }
        return a;
    }

    find_cube_side(i) {
        let surround = this.point[i].surround;
        let top = 0,
            left = 0,
            right = 0;
        for (let j = 0; j < surround.length; j++) {
            if (surround[j] % 27 === 0) {
                top += 1;
            } else if (surround[j] % 27 === 1) {
                left += 1;
            } else if (surround[j] % 27 === 2) {
                right += 1;
            }
        }
        if (right > 0) {
            return "right";
        } else if (left > 0) {
            return "left";
        } else {
            return "top";
        }
    }

}

class Puzzle_rhombitrihexagonal extends Puzzle_truncated_square {
    constructor(nx, ny, size) {
        //盤面情報
        super("rhombitrihexagonal");
        this.gridtype = 'rhombitrihexagonal';
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx + 2;
        this.ny0 = this.ny + 2;
        this.margin = -1; //for arrow of number pointing outside of the grid

        this.width0 = this.nx + 6;
        this.height0 = this.ny + 6;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 4,
            "arrow_cross": 4,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        var k = 0,
            k0;
        var nx = this.nx0;
        var ny = this.ny0;
        var r;
        var adjacent, surround, type, use, neighbor;
        var point = [];
        var adjacent = [];
        var surround = [];
        var neighbor = [];
        //center
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                var offsetx = i * (1.5 + 0.5 * Math.sqrt(3)) + 0.5;
                var offsety = j * (1 + Math.sqrt(3)) - (i % 2) * (0.5 + 0.5 * Math.sqrt(3)) + 0.5;

                k0 = k;
                type = 0;
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                point[k] = new Point(offsetx * this.size, (offsety) * this.size, type, adjacent, surround, use, neighbor, [], 0);
                k++;
                point[k] = new Point((offsetx) * this.size, (offsety - 0.5 - 0.5 * Math.sqrt(3)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.5 + Math.sqrt(3) / 6) * this.size, (offsety - 0.5 - 0.5 * Math.sqrt(3)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx - 0.5 - Math.sqrt(3) / 6) * this.size, (offsety - 0.5 - 0.5 * Math.sqrt(3)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 1 + Math.sqrt(2) * 0.5 * Math.cos(2 * Math.PI / 360 * 75)) * this.size, (offsety - Math.sqrt(2) * 0.5 * Math.sin(2 * Math.PI / 360 * 75)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx - 1 - Math.sqrt(2) * 0.5 * Math.cos(2 * Math.PI / 360 * 75)) * this.size, (offsety - Math.sqrt(2) * 0.5 * Math.sin(2 * Math.PI / 360 * 75)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;

                type = 1;
                r = 1;
                for (var m = 0; m < 6; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 60 + 0)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 60 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0].surround = point[k0].surround.concat([k]); //pushやspliceだと全てのpointが更新されてしまう
                    point[k].surround = point[k].surround.concat([k0]);
                    k++;
                }
                r = Math.sqrt(2) / 2;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 45)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 45)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 1]);
                    k++;
                }
                r = Math.sqrt(3) / 3;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].surround = point[k0 + 2].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 2]);
                    k++;
                }
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 180)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 180)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].surround = point[k0 + 3].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 3]);
                    k++;
                }
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 15)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 15)), type, adjacent, surround, use, neighbor);
                    point[k0 + 4].surround = point[k0 + 4].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 4]);
                    k++;
                }
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 - 15)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 - 15)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].surround = point[k0 + 5].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 5]);
                    k++;
                }

                type = 2;
                r = Math.sqrt(3) / 2;
                for (var m = 0; m < 6; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 60 + 30)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 60 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0].neighbor = point[k0].neighbor.concat([k]);
                    if (m === 5) {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 29].neighbor = point[k - 29].neighbor.concat([k]);
                    } else {
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                    }
                    k++;
                }
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 0)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].neighbor = point[k0 + 1].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 21].neighbor = point[k - 21].neighbor.concat([k]);
                    } else {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    }
                    k++;
                }
                r = Math.sqrt(3) / 6;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 180)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 180)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].neighbor = point[k0 + 2].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                    } else if (m === 1) {
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    } else {
                        point[k - 26].neighbor = point[k - 26].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    }
                    k++;
                }
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].neighbor = point[k0 + 3].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                    } else if (m === 1) {
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    } else {
                        point[k - 26].neighbor = point[k - 26].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    }
                    k++;
                }
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 - 30)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 - 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 4].neighbor = point[k0 + 4].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 21].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                    } else {
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                    }
                    k++;
                }
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 30)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].neighbor = point[k0 + 5].neighbor.concat([k]);
                    if (m === 3) {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                    } else {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 27].neighbor = point[k - 27].neighbor.concat([k]);
                    }
                    k++;
                }
            }
        }


        // 重複判定
        var renumber = new Array(point.length);
        for (var i = 0; i < point.length; i++) {
            if (!point[i]) {
                continue;
            }
            ;
            if (typeof renumber[i] !== "undefined") {
                continue;
            }
            ;
            renumber[i] = i;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j]) {
                    continue;
                }
                ;
                if ((point[i].x - point[j].x) ** 2 + (point[i].y - point[j].y) ** 2 < 0.01) {
                    renumber[j] = i;
                }
            }
        }
        //surround,neighbor置換
        for (var k = 0; k < point.length; k++) {
            if (!point[k]) {
                continue;
            }
            ;
            for (var n = 0; n < point[k].surround.length; n++) {
                let j = point[k].surround[n];
                let i = renumber[j];
                if (i != j) {
                    point[k].surround.splice(n, 1, i);
                }
            }
            for (var n = 0; n < point[k].neighbor.length; n++) {
                let j = point[k].neighbor[n];
                let i = renumber[j];
                if (i != j) {
                    if (point[k].neighbor.indexOf(i) === -1) {
                        point[k].neighbor.splice(n, 1, i); //無ければ置き換え
                    } else {
                        point[k].neighbor.splice(n, 1); //あったら削除
                    }
                }
            }
        }
        for (var j = 0; j < point.length; j++) {
            if (!point[j]) {
                continue;
            }
            ;
            let i = renumber[j];
            if (i == j) {
                continue;
            }
            ;
            if (typeof i === "undefined") {
                continue;
            }
            ;
            for (var n = 0; n < point[j].surround.length; n++) { //削除された点のsurroundを移し替え
                if (point[i].surround.indexOf(point[j].surround[n]) === -1) {
                    point[i].surround = point[i].surround.concat([point[j].surround[n]]);
                }
            }
            for (var n = 0; n < point[j].neighbor.length; n++) { //削除された点のneighborを移し替え
                if (point[i].neighbor.indexOf(point[j].neighbor[n]) === -1) {
                    point[i].neighbor = point[i].neighbor.concat([point[j].neighbor[n]]);
                }
            }
            delete point[j];
            //置換ここまで
        }

        // adjacent作成
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 0) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 1) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 1) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        //use更新
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0 || point[i].use === -1) {
                continue;
            }
            ;
            for (var k = 0; k < point[i].neighbor.length; k++) {
                point[point[i].neighbor[k]].use = 1;
            }
            for (var k = 0; k < point[i].surround.length; k++) {
                point[point[i].surround[k]].use = 1;
            }
        }
        this.point = this.point_connect_corners(this.create_corners(this.fix_points(point), 0.25, this.fix_points(point).length + 1)[0]);
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [5];
                } else if (submode === "9") {
                    type = [6];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2];
                        break;
                    case "mines":
                        type = [0, 1, 2];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 1) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 1 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

    rotate_left() {
        this.rotate_grid(-30, false);
    }

    rotate_right() {
        this.rotate_grid(30, false);
    }

}

class Puzzle_deltoidal_trihexagonal extends Puzzle_truncated_square {
    constructor(nx, ny, size) {
        //盤面情報
        super("deltoidal_trihexagonal");
        this.gridtype = 'deltoidal_trihexagonal';
        this.nx = nx;
        this.ny = ny;
        this.nx0 = this.nx + 2;
        this.ny0 = this.ny + 2;
        this.margin = -1; //for arrow of number pointing outside of the grid

        this.width0 = this.nx + 6;
        this.height0 = this.ny + 6;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 4,
            "arrow_cross": 4,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        var k = 0,
            k0;
        var nx = this.nx0;
        var ny = this.ny0;
        var r;
        var adjacent, surround, type, use, neighbor;
        var point = [];
        var adjacent = [];
        var surround = [];
        var neighbor = [];
        //center
        for (var j = 0; j < ny; j++) {
            for (var i = 0; i < nx; i++) {
                var offsetx = i * (1.5 + 0.5 * Math.sqrt(3)) + 0.5;
                var offsety = j * (1 + Math.sqrt(3)) - (i % 2) * (0.5 + 0.5 * Math.sqrt(3)) + 0.5;

                k0 = k;
                type = 1;
                if (i === 0 || i === nx - 1 || j === 0 || j === ny - 1) {
                    use = -1;
                } else {
                    use = 1;
                }
                point[k] = new Point(offsetx * this.size, (offsety) * this.size, type, adjacent, surround, use, neighbor, [], 0);
                k++;
                point[k] = new Point((offsetx) * this.size, (offsety - 0.5 - 0.5 * Math.sqrt(3)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 0.5 + Math.sqrt(3) / 6) * this.size, (offsety - 0.5 - 0.5 * Math.sqrt(3)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx - 0.5 - Math.sqrt(3) / 6) * this.size, (offsety - 0.5 - 0.5 * Math.sqrt(3)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx + 1 + Math.sqrt(2) * 0.5 * Math.cos(2 * Math.PI / 360 * 75)) * this.size, (offsety - Math.sqrt(2) * 0.5 * Math.sin(2 * Math.PI / 360 * 75)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;
                point[k] = new Point((offsetx - 1 - Math.sqrt(2) * 0.5 * Math.cos(2 * Math.PI / 360 * 75)) * this.size, (offsety - Math.sqrt(2) * 0.5 * Math.sin(2 * Math.PI / 360 * 75)) * this.size, type, adjacent, surround, use, neighbor, [], 1);
                k++;

                type = 0;
                r = 1;
                for (var m = 0; m < 6; m++) {
                    if ((i % 2 === 1 && m === 1) || m === 2) {
                        var type2 = 1;
                    } else {
                        var type2 = 0;
                    }
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 60 + 0)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 60 + 0)), type, adjacent, surround, use, neighbor, [], type2);
                    point[k0].surround = point[k0].surround.concat([k]); //pushやspliceだと全てのpointが更新されてしまう
                    point[k].surround = point[k].surround.concat([k0]);
                    k++;
                }
                r = Math.sqrt(2) / 2;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 45)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 45)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].surround = point[k0 + 1].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 1]);
                    k++;
                }
                r = Math.sqrt(3) / 3;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].surround = point[k0 + 2].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 2]);
                    k++;
                }
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 180)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 180)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].surround = point[k0 + 3].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 3]);
                    k++;
                }
                r = 0.5 * Math.sqrt(2);
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 15)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 15)), type, adjacent, surround, use, neighbor);
                    point[k0 + 4].surround = point[k0 + 4].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 4]);
                    k++;
                }
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 - 15)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 - 15)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].surround = point[k0 + 5].surround.concat([k]);
                    point[k].surround = point[k].surround.concat([k0 + 5]);
                    k++;
                }


                type = 2;
                r = Math.sqrt(3) / 2;
                for (var m = 0; m < 6; m++) {
                    point[k] = new Point(point[k0].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 60 + 30)), point[k0].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 60 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0].neighbor = point[k0].neighbor.concat([k]);
                    if (m === 5) {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 29].neighbor = point[k - 29].neighbor.concat([k]);
                    } else {
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                    }
                    k++;
                }
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 1].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 0)), point[k0 + 1].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 1].neighbor = point[k0 + 1].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 21].neighbor = point[k - 21].neighbor.concat([k]);
                    } else {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    }
                    k++;
                }
                r = Math.sqrt(3) / 6;
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 2].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 180)), point[k0 + 2].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 180)), type, adjacent, surround, use, neighbor);
                    point[k0 + 2].neighbor = point[k0 + 2].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                    } else if (m === 1) {
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    } else {
                        point[k - 26].neighbor = point[k - 26].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    }
                    k++;
                }
                for (var m = 0; m < 3; m++) {
                    point[k] = new Point(point[k0 + 3].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 120 + 0)), point[k0 + 3].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 120 + 0)), type, adjacent, surround, use, neighbor);
                    point[k0 + 3].neighbor = point[k0 + 3].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 22].neighbor = point[k - 22].neighbor.concat([k]);
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                    } else if (m === 1) {
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    } else {
                        point[k - 26].neighbor = point[k - 26].neighbor.concat([k]);
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                    }
                    k++;
                }
                r = 0.5;
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 4].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 - 30)), point[k0 + 4].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 - 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 4].neighbor = point[k0 + 4].neighbor.concat([k]);
                    if (m === 0) {
                        point[k - 21].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                    } else {
                        point[k - 25].neighbor = point[k - 25].neighbor.concat([k]);
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                    }
                    k++;
                }
                for (var m = 0; m < 4; m++) {
                    point[k] = new Point(point[k0 + 5].x + r * this.size * Math.cos(2 * Math.PI / 360 * (m * 90 + 30)), point[k0 + 5].y + r * this.size * Math.sin(2 * Math.PI / 360 * (m * 90 + 30)), type, adjacent, surround, use, neighbor);
                    point[k0 + 5].neighbor = point[k0 + 5].neighbor.concat([k]);
                    if (m === 3) {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 23].neighbor = point[k - 23].neighbor.concat([k]);
                    } else {
                        point[k - 24].neighbor = point[k - 24].neighbor.concat([k]);
                        point[k - 27].neighbor = point[k - 27].neighbor.concat([k]);
                    }
                    k++;
                }
            }
        }


        // 重複判定
        var renumber = new Array(point.length);
        for (var i = 0; i < point.length; i++) {
            if (!point[i]) {
                continue;
            }
            ;
            if (typeof renumber[i] !== "undefined") {
                continue;
            }
            ;
            renumber[i] = i;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j]) {
                    continue;
                }
                ;
                if ((point[i].x - point[j].x) ** 2 + (point[i].y - point[j].y) ** 2 < 0.01) {
                    renumber[j] = i;
                }
            }
        }
        //surround,neighbor置換
        for (var k = 0; k < point.length; k++) {
            if (!point[k]) {
                continue;
            }
            ;
            for (var n = 0; n < point[k].surround.length; n++) {
                let j = point[k].surround[n];
                let i = renumber[j];
                if (i != j) {
                    point[k].surround.splice(n, 1, i);
                }
            }
            for (var n = 0; n < point[k].neighbor.length; n++) {
                let j = point[k].neighbor[n];
                let i = renumber[j];
                if (i != j) {
                    if (point[k].neighbor.indexOf(i) === -1) {
                        point[k].neighbor.splice(n, 1, i); //無ければ置き換え
                    } else {
                        point[k].neighbor.splice(n, 1); //あったら削除
                    }
                }
            }
        }
        for (var j = 0; j < point.length; j++) {
            if (!point[j]) {
                continue;
            }
            ;
            let i = renumber[j];
            if (i == j) {
                continue;
            }
            ;
            if (typeof i === "undefined") {
                continue;
            }
            ;
            for (var n = 0; n < point[j].surround.length; n++) { //削除された点のsurroundを移し替え
                if (point[i].surround.indexOf(point[j].surround[n]) === -1) {
                    point[i].surround = point[i].surround.concat([point[j].surround[n]]);
                }
            }
            for (var n = 0; n < point[j].neighbor.length; n++) { //削除された点のneighborを移し替え
                if (point[i].neighbor.indexOf(point[j].neighbor[n]) === -1) {
                    point[i].neighbor = point[i].neighbor.concat([point[j].neighbor[n]]);
                }
            }
            delete point[j];
            //置換ここまで
        }

        // adjacent作成
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 0) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 1) {
                continue;
            }
            ;
            for (var j = i + 1; j < point.length; j++) {
                if (!point[j] || point[j].type != 1) {
                    continue;
                }
                ;
                for (var k = 0; k < point[i].neighbor.length; k++) {
                    if (point[j].neighbor.indexOf(point[i].neighbor[k]) != -1) {
                        point[i].adjacent = point[i].adjacent.concat([j]);
                        point[j].adjacent = point[j].adjacent.concat([i]);
                    }
                }
            }
        }
        //use更新
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0 || point[i].use === -1) {
                continue;
            }
            ;
            for (var k = 0; k < point[i].neighbor.length; k++) {
                point[point[i].neighbor[k]].use = 1;
            }
            for (var k = 0; k < point[i].surround.length; k++) {
                point[point[i].surround[k]].use = 1;
            }
        }
        //surround並び替え
        var s0;
        for (var i = 0; i < point.length; i++) {
            if (!point[i] || point[i].type != 0 || point[i].use === -1) {
                continue;
            }
            ;
            if (point[i].type2 === 1) {
                s0 = point[i].surround[2];
                point[i].surround[2] = point[i].surround[3];
                point[i].surround[3] = s0;
            }
        }
        this.point = this.point_connect_corners(this.create_corners(this.fix_points(point), 0.25, this.fix_points(point).length + 1)[0]);
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "multicolor":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [5];
                } else if (submode === "9") {
                    type = [6];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2];
                        break;
                    case "mines":
                        type = [0, 1, 2];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 1) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 1 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

    rotate_left() {
        this.rotate_grid(-30, false);
    }

    rotate_right() {
        this.rotate_grid(30, false);
    }

}

class Puzzle_penrose_P3 extends Puzzle {
    constructor(side, order, size) {
        //盤面情報
        super('penrose_P3');
        this.nx = side;
        this.ny = order;
        this.nx0 = this.nx + 2;
        this.ny0 = this.ny + 2;
        this.margin = -1; //for arrow of number pointing outside of the grid
        // Extra grid settings
        this.sudoku = [INPUT.nb_penrose1,
            INPUT.nb_penrose2, 0, 0
        ];
        this.ngrids = order;
        // The grid_offset coefficients determine which part of the infinite
        // Penrose tiling you get. Ideally we would make them fully configurable,
        // but it's a bit fiddly. They should not be integer, in order to avoid
        // singular cases (more than two grid lines meeting at a point).
        // We currently just allow you to configure two parameters.
        this.rotational = this.sudoku[0];
        this.variation = this.sudoku[1];
        this.grid_offset = Array.from({length: this.ngrids}, (_, i) =>
            1e-8 + (this.variation / 2 + i * this.rotational / this.ngrids) % 1.0);
        this.width0 = this.nx;
        this.height0 = this.nx;
        this.width_c = this.width0;
        this.height_c = this.height0;
        this.width = this.width_c;
        this.height = this.height_c;
        this.canvasx = this.width_c * this.size;
        this.canvasy = this.height_c * this.size;
        this.space = [];
        this.size = size;
        this.onoff_symbolmode_list = {
            "cross": 4,
            "arrow_cross": 4,
            "arrow_fourtip": 4,
            "degital": 7,
            "degital_f": 7,
            "arrow_eight": 8,
            "arrow_fouredge_B": 8,
            "arrow_fouredge_G": 8,
            "arrow_fouredge_E": 8,
            "dice": 9,
            "polyomino": 9
        };
        this.reset();
    }

    create_point() {
        this.corner_table = [];
        const PI = Math.PI;
        // Express the size of tiling required as a region of the dual graph.
        // The dual graph contains O(ngrids^2) tiles per grid period,
        // so we scale down the area of the region as O(ngrids^2) to get
        // an approximately equal number of tiles independent of ngrids.
        // Because the disc-shaped region is convex, the tiling generated
        // will be ribbon-convex.
        const sqradius = (this.nx * this.nx * 4) / (this.ngrids * this.ngrids)
        const sqradius0 = (this.nx0 * this.nx0 * 4) / (this.ngrids * this.ngrids)

        // Compute the identity of the next tile in the tiling,
        // using a de Bruijn grid.
        // Ref.: https://www.mathpages.com/home/kmath621/kmath621.htm
        var next_gridpoint = (x, y, i, j, dir) => {
            const rel = (this.ngrids + j - i) % this.ngrids;
            const costh = Math.cos(rel * 2 * PI / this.ngrids);
            const sinth = Math.sin(rel * 2 * PI / this.ngrids);
            let yco = -(x + this.grid_offset[i]) * (costh / sinth) + (y + this.grid_offset[j]) / sinth;
            let nextyco = yco + dir * 1000;
            let bestp = null;
            let besty = null;
            for (let p = 1; p < this.ngrids; p++) {
                if (p == rel) {
                    continue;
                }
                const costh = Math.cos(p * 2 * PI / this.ngrids);
                const sinth = Math.sin(p * 2 * PI / this.ngrids);
                const base = -(x + this.grid_offset[i]) * (costh / sinth);
                const off = Math.abs(1 / sinth);
                const go = this.grid_offset[(i + p) % this.ngrids];
                if (dir > 0) {
                    const thisy = Math.ceil(((yco - base) / off) - go * Math.sign(sinth));
                    const higher = base + off * (thisy + go * Math.sign(sinth));

                    if (higher < nextyco) {
                        nextyco = higher;
                        bestp = p;
                        besty = 0 + thisy * Math.sign(sinth);
                    }
                } else {
                    const thisy = Math.floor(((yco - base) / off) - go * Math.sign(sinth));
                    const lower = base + off * (thisy + go * Math.sign(sinth));
                    if (lower > nextyco) {
                        nextyco = lower;
                        bestp = p;
                        besty = 0 + thisy * Math.sign(sinth);
                    }
                }
            }
            const bestj = (this.ngrids + i + bestp) % this.ngrids;
            const rsq = nextyco * nextyco + (x + this.grid_offset[i]) * (x + this.grid_offset[i]);
            return {xnum: x, ynum: besty, i: i, j: bestj, rsq: rsq}
        };
        // Version of next_gridpoint that starts from the point on grid i that's
        // nearest the origin, instead of from a known tile. This is to make sure
        // that we start with a tile adjacent to the centre of symmetry, so that
        // we can align it to (0,0).
        var initial_gridpoint = (i, dir) => {
            let yco = 0;
            let nextyco = yco + dir * 1000;
            let bestp = null;
            let besty = null;
            for (let p = 1; p < this.ngrids; p++) {
                const costh = Math.cos(p * 2 * PI / this.ngrids);
                const sinth = Math.sin(p * 2 * PI / this.ngrids);
                const base = -(this.grid_offset[i]) * (costh / sinth);
                const off = Math.abs(1 / sinth);
                const go = this.grid_offset[(i + p) % this.ngrids];
                if (dir > 0) {
                    const thisy = Math.ceil(((yco - base) / off) - go * Math.sign(sinth));
                    const higher = base + off * (thisy + go * Math.sign(sinth));

                    if (higher < nextyco) {
                        nextyco = higher;
                        bestp = p;
                        besty = 0 + thisy * Math.sign(sinth);
                    }
                } else {
                    const thisy = Math.floor(((yco - base) / off) - go * Math.sign(sinth));
                    const lower = base + off * (thisy + go * Math.sign(sinth));
                    if (lower > nextyco) {
                        nextyco = lower;
                        bestp = p;
                        besty = 0 + thisy * Math.sign(sinth);
                    }
                }
            }
            const bestj = (this.ngrids + i + bestp) % this.ngrids;
            const rsq = nextyco * nextyco + this.grid_offset[i] * this.grid_offset[i];
            return {xnum: 0, ynum: besty, i: i, j: bestj, rsq: rsq}
        };

        var k = 0;
        var point = [];
        // List of tile-specs to add in next phase
        var queue = [],
            oldqueue;
        // Map of tile-specs to their index in point[]
        var existing_tiles = new Map();

        var get_tile_name = (spec) => {
            var rel = (this.ngrids + spec.j - spec.i) % this.ngrids;
            if (rel > this.ngrids / 2) { // swap i,j
                return "<" + spec.j + "|" + spec.i + ">(" + spec.ynum + "," + spec.xnum + ")";
            } else {
                return "<" + spec.i + "|" + spec.j + ">(" + spec.xnum + "," + spec.ynum + ")";
            }
        }
        // closure modifies 'queue' and 'existing_tiles'
        var add_tile = (tile_spec, loc_spec, use) => {
            var name = get_tile_name(tile_spec);
            if (existing_tiles.has(name)) {
                return;
            }
            var rel = (this.ngrids + tile_spec.j - tile_spec.i) % this.ngrids;
            var i, j, xnum, ynum;
            if (rel > this.ngrids / 2) { // swap i,j
                i = tile_spec.j;
                j = tile_spec.i;
                xnum = tile_spec.ynum;
                ynum = tile_spec.xnum;
            } else {
                i = tile_spec.i;
                j = tile_spec.j;
                xnum = tile_spec.xnum;
                ynum = tile_spec.ynum;
            }
            var xoffi = Math.sin(2 * i * PI / this.ngrids) * this.size,
                yoffi = -Math.cos(2 * i * PI / this.ngrids) * this.size;
            var xoffj = Math.sin(2 * j * PI / this.ngrids) * this.size,
                yoffj = -Math.cos(2 * j * PI / this.ngrids) * this.size;
            var xco = loc_spec.xco,
                yco = loc_spec.yco;
            if (rel > this.ngrids / 2) {
                if (loc_spec.dir > 0) {
                    xco = xco - xoffi;
                    yco = yco - yoffi;
                } else {
                    xco = xco - xoffj;
                    yco = yco - yoffj;
                }
            } else if (loc_spec.dir < 0) {
                xco = xco - xoffi - xoffj;
                yco = yco - yoffi - yoffj;
            }
            var xcen = xco + 0.5 * xoffi + 0.5 * xoffj,
                ycen = yco + 0.5 * yoffi + 0.5 * yoffj;
            var xco = [xco, xco + xoffi, xco + xoffi + xoffj, xco + xoffj];
            var yco = [yco, yco + yoffi, yco + yoffi + yoffj, yco + yoffj];

            var loc_spec, nbr_spec, s, nbr;
            var surround = [null, null, null, null];
            var edge = [null, null, null, null];
            var adja = [null, null, null, null];

            // For each of the four directions, compute the name of
            // the tile that should be adjacent, and look up whether
            // it already exists. If it does, update the adjacency
            // information from it. If it does not, add it to the
            // queue to be created in the next pass.

            nbr_spec = next_gridpoint(xnum, ynum, i, j, 1) // next along xline
            nbr = existing_tiles.get(get_tile_name(nbr_spec))
            if (nbr) {
                adja[2] = nbr
                nbr = point[nbr]
                s = ((this.ngrids + nbr_spec.j - nbr_spec.i) % this.ngrids) > this.ngrids / 2
                surround[3] = s ? nbr.surround[1] : nbr.surround[0]
                surround[2] = s ? nbr.surround[2] : nbr.surround[1]
                edge[2] = s ? nbr.neighbor[1] : nbr.neighbor[0]
            } else {
                loc_spec = {xco: xco[3], yco: yco[3], dir: 1}
                queue.push({tile_spec: nbr_spec, loc_spec: loc_spec})
            }
            nbr_spec = next_gridpoint(xnum, ynum, i, j, -1) // prev along xline
            nbr = existing_tiles.get(get_tile_name(nbr_spec))
            if (nbr) {
                adja[0] = nbr
                nbr = point[nbr]
                s = ((this.ngrids + nbr_spec.j - nbr_spec.i) % this.ngrids) > this.ngrids / 2
                surround[1] = s ? nbr.surround[3] : nbr.surround[2]
                surround[0] = s ? nbr.surround[0] : nbr.surround[3]
                edge[0] = s ? nbr.neighbor[3] : nbr.neighbor[2]
            } else {
                loc_spec = {xco: xco[1], yco: yco[1], dir: -1}
                queue.push({tile_spec: nbr_spec, loc_spec: loc_spec})
            }
            nbr_spec = next_gridpoint(ynum, xnum, j, i, 1) // next along yline
            nbr = existing_tiles.get(get_tile_name(nbr_spec))
            if (nbr) {
                adja[3] = nbr
                nbr = point[nbr]
                s = ((this.ngrids + nbr_spec.j - nbr_spec.i) % this.ngrids) > this.ngrids / 2
                surround[0] = s ? nbr.surround[1] : nbr.surround[0]
                surround[3] = s ? nbr.surround[2] : nbr.surround[1]
                edge[3] = s ? nbr.neighbor[1] : nbr.neighbor[0]
            } else {
                loc_spec = {xco: xco[0], yco: yco[0], dir: 1}
                queue.push({tile_spec: nbr_spec, loc_spec: loc_spec})
            }
            nbr_spec = next_gridpoint(ynum, xnum, j, i, -1) // prev along yline
            nbr = existing_tiles.get(get_tile_name(nbr_spec))
            if (nbr) {
                adja[1] = nbr
                nbr = point[nbr]
                s = ((this.ngrids + nbr_spec.j - nbr_spec.i) % this.ngrids) > this.ngrids / 2
                surround[2] = s ? nbr.surround[3] : nbr.surround[2]
                surround[1] = s ? nbr.surround[0] : nbr.surround[3]
                edge[1] = s ? nbr.neighbor[3] : nbr.neighbor[2]
            } else {
                loc_spec = {xco: xco[2], yco: yco[2], dir: -1}
                queue.push({tile_spec: nbr_spec, loc_spec: loc_spec})
            }

            // Create vertices if they don't already exist
            var type = 1;
            for (let e = 0; e < 4; e++) {
                if (surround[e] == null) {
                    point[k] = new Point(xco[e], yco[e], type, [], [], use, []);
                    surround[e] = k;
                    k++;
                } else if (use == 1) {
                    point[surround[e]].use = 1;
                }
            }
            for (let e = 0; e < 4; e++) {
                // Update mapping vertex -> adjacent vertex
                let se = surround[e],
                    sf = surround[(e + 1) % 4];
                if (point[se].adjacent.indexOf(sf) == -1) {
                    point[se].adjacent = point[se].adjacent.concat([sf])
                }
                if (point[sf].adjacent.indexOf(se) == -1) {
                    point[sf].adjacent = point[sf].adjacent.concat([se])
                }
            }
            // Create edges if they don't already exist
            type = 2;
            for (let e = 0; e < 4; e++) {
                if (edge[e] == null) {
                    point[k] = new Point((point[surround[e]].x + point[surround[(e + 1) % 4]].x) / 2,
                        (point[surround[e]].y + point[surround[(e + 1) % 4]].y) / 2,
                        type, [], [], use, []);
                    edge[e] = k;
                    k++;
                } else if (use == 1) {
                    point[edge[e]].use = 1;
                }
            }

            // Create face
            type = 0;
            point[k] = new Point(xcen, ycen, type, adja, surround, use, edge);
            for (let e = 0; e < 4; e++) {
                // Update mapping edge -> face
                point[edge[e]].neighbor = point[edge[e]].neighbor.concat([k])
                if (adja[e] != null) {
                    // Update mapping face -> adjacent face
                    point[adja[e]].adjacent[point[adja[e]].neighbor.indexOf(edge[e])] = k
                }
            }
            existing_tiles.set(name, k);
            k++;
        }

        // Initial tile
        let init_spec = initial_gridpoint(0, 1)
        add_tile(init_spec, {xco: 0.0, yco: 0.0, dir: 1}, 1)
        for (var iter = 0;
             (queue.length > 0) && (iter < 100); iter++) {
            oldqueue = queue;
            queue = [];
            for (var n = 0; n < oldqueue.length; n++) {
                if (oldqueue[n].tile_spec.rsq <= sqradius0) {
                    var use = (oldqueue[n].tile_spec.rsq <= sqradius + 1e-4) ? 1 : 0;
                    add_tile(oldqueue[n].tile_spec, oldqueue[n].loc_spec, use);
                }
            }
            if (queue.length == 0) {
                break;
            }
        }

        this.point = this.point_connect_corners(this.create_corners(this.fix_points(point), 0.25, this.fix_points(point).length + 1)[0]);
    }

    reset_frame() {
        this.create_point();
        this.space = [];

        this.centerlist = [];
        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].use === 1 && this.point[i].type === 0) {
                this.centerlist.push(i);
            }
        }
        this.search_center();
        this.width_c = this.width;
        this.height_c = this.height;
        this.center_n0 = this.center_n;
        this.canvasxy_update();
        this.canvas_size_setting();
        this.point_move((this.canvasx * 0.5 - this.point[this.center_n].x + 0.5), (this.canvasy * 0.5 - this.point[this.center_n].y + 0.5), this.theta);

        this.make_frameline();
        this.cursol = this.centerlist[0];
        this.cursolS = 4 * (this.nx0) * (this.nx0) + 4 + 4 * (this.nx0);
    }

    search_center() {
        var xmax = 0,
            xmin = 1e5;
        var ymax = 0,
            ymin = 1e5;
        for (var i of this.centerlist) {
            if (this.point[i].x > xmax) {
                xmax = this.point[i].x;
            }
            if (this.point[i].x < xmin) {
                xmin = this.point[i].x;
            }
            if (this.point[i].y > ymax) {
                ymax = this.point[i].y;
            }
            if (this.point[i].y < ymin) {
                ymin = this.point[i].y;
            }
        }
        var x = (xmax + xmin) / 2;
        var y = (ymax + ymin) / 2;
        this.width = (xmax - xmin) / this.size + 2.5;
        this.height = (ymax - ymin) / this.size + 2.5;

        var min0, min = 10e6;
        var num = 0;
        for (var i in this.point) {
            min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
            if (min0 < min) {
                min = min0;
                num = i;
            }
        }
        this.center_n = parseInt(num);
    }

    type_set() {
        var type;
        let edit_mode = this.mode[this.mode.qa].edit_mode;
        let submode = this.mode[this.mode.qa][edit_mode][0];
        switch (edit_mode) {
            case "surface":
            case "board":
                type = [0];
                break;
            case "symbol":
            case "move":
                if (!this.draw_edges) {
                    type = [0];
                } else {
                    type = [0, 1, 2];
                }
                break;
            case "number":
                if (submode === "2") {
                    type = [0];
                } else if (submode === "3") {
                    type = [4];
                } else if (submode === "9") {
                    type = [5];
                } else {
                    if (!this.draw_edges) {
                        type = [0];
                    } else {
                        type = [0, 1, 2];
                    }
                }
                break;
            case "line":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else if (submode === "5") {
                    type = [0, 2];
                } else {
                    type = [0];
                }
                break;
            case "lineE":
                if (submode === "4") {
                    type = [2];
                } else if (submode === "2") {
                    type = [0, 1];
                } else {
                    type = [1];
                }
                break;
            case "wall":
                if (this.drawing) {
                    type = [this.point[this.last].type];
                } else {
                    type = [2];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "special":
                if (submode === "polygon") {
                    type = [1];
                } else {
                    type = [0, 1];
                }
                break;
            case "cage":
                if (submode === "1") {
                    type = [0];
                } else if (submode === "2") {
                    type = [6];
                }
                break;
            case "combi":
                switch (submode) {
                    case "tents":
                    case "linex":
                    case "yajilin":
                        type = [0, 2];
                        break;
                    case "edgex":
                    case "edgexoi":
                    case "star":
                        type = [0, 1, 2];
                        break;
                    case "blpo":
                    case "blwh":
                    case "battleship":
                    case "magnets":
                    case "lineox":
                    case "hashi":
                    case "arrowS":
                    case "shaka":
                    case "numfl":
                    case "alfl":
                        type = [0];
                        break;
                    case "edgesub":
                        type = [0, 1];
                        break;
                    case "akari":
                        type = [0, 2];
                        break;
                    case "mines":
                        type = [0, 1, 2];
                        break;
                }
                break;
            case "sudoku":
                type = [0];
                break;
        }
        return type;
    }

    recalculate_num(x, y, num) {
        var min0, min = 10e6;
        var num0 = 0;
        var r0 = 0.5 * Math.sqrt(2) / Math.cos(2 * Math.PI / 360 * 22.5);
        var r1 = Math.sqrt(2) - 1;
        if (this.point[num].type != 0) {
            return num;
        }

        for (var i = 0; i < this.point.length; i++) {
            if (this.point[i] && this.point[i].type === 0 && this.point[i].use === 1) {
                min0 = (x - this.point[i].x) ** 2 + (y - this.point[i].y) ** 2;
                if (min0 < min) {
                    if (this.point[i].type2 === 0 && min0 > (r0 * this.size) ** 2) {
                        continue;
                    } //円形の内側に入っていなければ更新しない
                    if (this.point[i].type2 === 1 && min0 > (r1 * this.size) ** 2) {
                        continue;
                    }
                    min = min0;
                    num = i;
                }
            }
        }
        return parseInt(num);
    }

    rotate_left() {
        this.rotate_grid(-45, false);
    }

    rotate_right() {
        this.rotate_grid(45, false);
    }

    direction_arrow8(x, y, x0, y0) {
        var angle = Math.atan2(y - y0, x - x0) * 360 / 2 / Math.PI + 180;
        if (this.reflect[0] === -1) {
            angle = (180 - angle + 360) % 360;
        }
        if (this.reflect[1] === -1) {
            angle = (360 - angle + 360) % 360;
        }
        angle = (angle - this.theta + 360) % 360;
        angle -= 180;
        var a;
        if (angle < -157.5 || angle > 157.5) {
            a = 1;
        } else if (angle > -157.5 && angle < -112.5) {
            a = 4;
        } else if (angle > -112.5 && angle < -67.5) {
            a = 0;
        } else if (angle > -67.5 && angle < -22.5) {
            a = 5;
        } else if (angle > -22.5 && angle < 22.5) {
            a = 2;
        } else if (angle > 22.5 && angle < 67.5) {
            a = 7;
        } else if (angle > 67.5 && angle < 112.5) {
            a = 3;
        } else if (angle > 112.5 && angle < 157.5) {
            a = 6;
        }
        return a;
    }

}

export const BOARDS = { Puzzle_hex, Puzzle_tri, Puzzle_pyramid, Puzzle_truncated_square, Puzzle_tetrakis_square, Puzzle_snub_square, Puzzle_cairo_pentagonal, Puzzle_iso, Puzzle_rhombitrihexagonal, Puzzle_deltoidal_trihexagonal, Puzzle_penrose_P3 };
