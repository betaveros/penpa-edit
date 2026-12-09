// Region data and the genre dispatch for conflict checking.
//
// PORTED, not rewritten: Penpa+ docs/js/class_p.js (MIT), by tools/port_conflicts.py.

export const ConflictMixin = (Base) => class extends Base {
    getregiondata(row_size, col_size, mode = "pu_q", alphabetical = true) {
        // Regions
        var counter = 0;
        var cell_matrix = [];
        var up_matrix = [];
        var right_matrix = [];

        for (var i = 0; i < row_size; i++) {
            cell_matrix[i] = new Array(parseInt(col_size)).fill(0);
        }
        for (var i = 0; i < (parseInt(row_size) + 1); i++) {
            up_matrix[i] = new Array(parseInt(col_size)).fill(0);
        }
        for (var i = 0; i < (row_size); i++) {
            right_matrix[i] = new Array(parseInt(col_size) + 1).fill(0);
        }

        if (mode === "pu_q") {
            var edge_elements = [this.pu_q.lineE];
            var supportstyles = [2, 21];
        } else if (mode === "pu_a") {
            var edge_elements = [this.pu_a.lineE];
            var supportstyles = [3];
        }
        // Full mode: accept edges of any normal style and from both problem/solution mode
        else if (mode === "full") {
            var edge_elements = [this.pu_q.lineE, this.pu_a.lineE];
            var supportstyles = [2, 3, 4, 5, 8, 9, 21];
        }

        // Setup Edge Matrices
        var pointA, pointA_x, pointA_y, edge, points;
        for (let edge_map of edge_elements) {
            for (edge in edge_map) {
                // If black edge or thicker edge in problem, green edge in solution
                if (supportstyles.includes(edge_map[edge])) {
                    points = edge.split(',');
                    pointA = Number(points[0]) - (this.nx0 * this.ny0);
                    pointA_x = (pointA % this.nx0); //column
                    pointA_y = parseInt(pointA / this.nx0); //row
                    if ((Number(points[1]) - Number(points[0])) === 1) {
                        // data for up matrix
                        up_matrix[pointA_y - 1][pointA_x - 1] = 1;
                    } else {
                        right_matrix[pointA_y - 1][pointA_x - 1] = 1;
                    }
                }
            }
        }

        // Check Frame
        for (edge in this.frame) {
            // If black edge
            if (this.frame[edge] === 2) {
                points = edge.split(',');
                pointA = Number(points[0]) - (this.nx0 * this.ny0);
                pointA_x = (pointA % this.nx0); //column
                pointA_y = parseInt(pointA / this.nx0); //row
                if ((Number(points[1]) - Number(points[0])) === 1) {
                    // data for up matrix
                    up_matrix[pointA_y - 1][pointA_x - 1] = 1;
                } else {
                    right_matrix[pointA_y - 1][pointA_x - 1] = 1;
                }
            }
        }

        // Define regions using numbers
        // Loop through each cell
        for (var i = 0; i < row_size; i++) {
            for (var j = 0; j < col_size; j++) {
                // first row doesnt have up
                if (i === 0) {
                    // 0,0 is starting reference
                    if (j > 0) {
                        if (right_matrix[i][j] === 0) {
                            cell_matrix[i][j] = cell_matrix[i][j - 1];
                        } else {
                            counter++;
                            cell_matrix[i][j] = counter;
                        }
                    }
                } else {
                    // UP
                    if (up_matrix[i][j] === 0) {
                        if (j > 0) {
                            // Change all connected cells to this new value
                            for (var k = 0; k <= i; k++) {
                                for (var m = 0; m < col_size; m++) {
                                    if (cell_matrix[k][m] === cell_matrix[i][j]) {
                                        cell_matrix[k][m] = cell_matrix[i - 1][j];
                                    }
                                }
                            }
                        }
                        cell_matrix[i][j] = cell_matrix[i - 1][j];
                    } else {
                        counter++;
                        if (j > 0) {
                            // Change all connected cells to this new value
                            for (var k = 0; k <= i; k++) {
                                for (var m = 0; m < col_size; m++) {
                                    if (cell_matrix[k][m] === cell_matrix[i][j]) {
                                        cell_matrix[k][m] = counter;
                                    }
                                }
                            }
                        }
                        cell_matrix[i][j] = counter;
                    }
                    // RIGHT
                    if (j < (col_size) - 1) {
                        if (right_matrix[i][j + 1] === 0) {
                            cell_matrix[i][j + 1] = cell_matrix[i][j];
                        } else {
                            counter++;
                            cell_matrix[i][j + 1] = counter;
                        }
                    }
                }
            }
        }

        // Find unique numbers
        var unique_nums = [];
        for (var i = 0; i < row_size; i++) {
            for (var j = 0; j < col_size; j++) {
                if (unique_nums.indexOf(cell_matrix[i][j]) === -1) {
                    unique_nums.push(cell_matrix[i][j]);
                }
            }
        }
        var size_unique_nums = unique_nums.length;
        var cell_char;

        for (var k = 0; k < size_unique_nums; k++) {
            if (alphabetical) {
                // Loop through each region to convert to Alphabet
                // Temporary solution, but later find efficient way
                // 26 alphabets and then cycle
                cell_char = String.fromCharCode(65 + (k % 26));
            } else {
                // Just return a numeric matrix with all regions being
                // unique.
                cell_char = k;
            }
            for (var i = 0; i < row_size; i++) {
                for (var j = 0; j < col_size; j++) {
                    if (cell_matrix[i][j] === unique_nums[k]) {
                        cell_matrix[i][j] = cell_char;
                    }
                }
            }
        }
        return cell_matrix;
    }

    check_conflict(current_sol) {
        if (this.settings.show_conflicts) {
            // User has disabled conflict detection.
            this.conflict_cells = [];
            this.conflict_cell_values = [];
            return;
        }
        if (this.user_tags) {
            this.conflicts.reset();
            const tags = new Set(this.user_tags);
            if (tags.has('noconflict')) {
                return false;
            }
            if (tags.has('consecutivepairs')) {
                this.conflicts.check_sudoku();
                // check consecutive only if no classic conflict
                if (this.conflict_cells.length === 0) {
                    this.conflicts.check_consecutivepairs();
                }
            } else if (tags.has('consecutive') || tags.has('nonconsecutive')) {
                this.conflicts.check_sudoku();
                // check consecutive only if no classic conflict
                if (this.conflict_cells.length === 0) {
                    this.conflicts.check_consecutive();
                }
            } else if (tags.has('irregular')) {
                this.conflicts.check_irregular();
            } else if (tags.has('alphabet') && tags.has('classic')) {
                this.conflicts.check_sudoku(true);
            } else if (tags.has('classic')) {
                this.conflicts.check_sudoku();
            } else if (tags.has('starbattle')) {
                this.conflicts.check_star_battle();
            } else if (tags.has('tomtom')) {
                this.conflicts.check_tomtom();
            } else if (tags.has('latin')) {
                this.conflicts.check_latin_square();
            }
            this.previous_sol = current_sol;
            if (this.conflict_cells.length !== 0) {
                return true;
            } else {
                return false;
            }
        }
    }
};
