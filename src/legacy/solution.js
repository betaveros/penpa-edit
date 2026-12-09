// Answer strings for answer checking.
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_p.js, MIT,
// (c) Opt-Pan and Swaroop Guggilam) by tools/port_solution.py. A solving link
// carries the setter's answer as the exact string these methods produce, so the
// checker has to build it the same way. Regenerate rather than hand-edit.

export const SolutionMixin = (Base) => class extends Base {
    make_frameline() {
        var gr = 1; // Solid line
        var ot = 2; // Thick line
        if (this.mode.grid[0] === "2") {
            gr = 11; // Dotted line
        } else if (this.mode.grid[0] === "3") {
            gr = 0; // No line
        }
        if (this.mode.grid[2] === "2") { // No Frame
            ot = gr; // The line frame is the same line as the inside
        }
        var max, min, key, corner;
        this.frame = {};
        for (var j = 0; j < this.centerlist.length; j++) {
            corner = this.point[this.centerlist[j]].surround.length;
            for (var i = 0; i < corner; i++) {
                max = Math.max(this.point[this.centerlist[j]].surround[i], this.point[this.centerlist[j]].surround[(i + 1) % corner]);
                min = Math.min(this.point[this.centerlist[j]].surround[i], this.point[this.centerlist[j]].surround[(i + 1) % corner]);
                key = min.toString() + "," + max.toString();
                if (this.frame[key]) {
                    this.frame[key] = gr;
                } else {
                    this.frame[key] = ot;
                }
            }
        }
        this.cellsoutsideFrame = [];
        if (this.grid_is_square()) {
            for (var i = 1; i < this.nx0 - 1; i++) {
                // Cell Center
                let cell_firstrow = i + 1 * this.nx0;
                let cell_lastrow = i + (this.ny0 - 2) * this.nx0;
                this.cellsoutsideFrame.push(cell_firstrow);
                this.cellsoutsideFrame.push(cell_lastrow);

                // Left and Right Edges of first row cell
                let lr_firstrow = this.point[cell_firstrow].neighbor.sort(function(a, b) {
                    return b - a; // Descending
                }).slice(0, 2);
                this.cellsoutsideFrame.push(lr_firstrow[0], lr_firstrow[1]);

                // Left and Right Edges of last row cell
                let lr_lastrow = this.point[cell_lastrow].neighbor.sort(function(a, b) {
                    return b - a; // Descending
                }).slice(0, 2);
                this.cellsoutsideFrame.push(lr_lastrow[0], lr_lastrow[1]);
            }
            for (var j = 1; j < this.ny0 - 1; j++) {
                // Cell Center
                let cell_firstcol = 1 + j * this.nx0;
                let cell_lastcol = this.nx0 - 2 + j * this.nx0;
                this.cellsoutsideFrame.push(cell_firstcol);
                this.cellsoutsideFrame.push(cell_lastcol);

                // Top and bottom Edges of first column cell
                let lr_firstcol = this.point[cell_firstcol].neighbor.sort(function(a, b) {
                    return a - b; // Ascending
                }).slice(0, 2);
                this.cellsoutsideFrame.push(lr_firstcol[0], lr_firstcol[1]);

                // Top and bottom Edges of last column cell
                let lr_lastcol = this.point[cell_lastcol].neighbor.sort(function(a, b) {
                    return a - b; // Ascending
                }).slice(0, 2);
                this.cellsoutsideFrame.push(lr_lastcol[0], lr_lastcol[1]);
            }
        }

        // Remove duplicates
        this.cellsoutsideFrame = [...new Set(this.cellsoutsideFrame.sort(function(a, b) {
            return a - b; // Ascending
        }))]
    }

    // Fill the neighbor array for edges and vertices

    get_surface_solution(surface_exact) {
        let solution = [];
        let pu = this.pu_a;
        for (var i in pu.surface) {
            // Exact surface colors
            if (surface_exact) {
                // Make the solution slightly smaller by adding multicolor directly into the parent array
                if (Array.isArray(pu.surface[i]))
                    solution.push([parseInt(i), ...pu.surface[i]]);
                else
                    solution.push([parseInt(i), pu.surface[i]]);
                continue;
            }
            // 1 is DG, 8 is GR, 3 is LG, 4 is BL
            let accepted_shades = [1, 3, 4, 8];

            if (this.pu_q.surface[i] && (accepted_shades.includes(this.pu_q.surface[i]))) {
                // ignore the shading if already in problem mode
            } else if (accepted_shades.includes(pu.surface[i])) {
                solution.push(i);
            }
        }
        return solution;
    }

    get_line_solution(line_ignore, line_exact) {
        let pu = this.pu_a;
        let solution = [];

        // Make a helper function to add an individual line segment based on the options chosen
        let check_line = (i, type) => {
            let l = pu[type][i];

            if (line_exact) {
                if (i.includes(',')) {
                    solution.push(i + "," + l);
                }
                return;
            }

            // Ignore "given" line segments (those which were present in the
            // original puzzle in any of a few specific styles)
            let lq = this.pu_q[type][i];
            if (line_ignore && lq && this.ignored_line_types[lq]) {
                return;
            }

            // Look for green or double lines, or if the user has ignored styles,
            // double or anything-but-double (making sure that this is an actual
            // segment and not an X or something)
            if (l === 3 || (this.settings.ignore_line_style && l !== 30 && i.includes(',')))
                solution.push(i + ",1");
            else if (l === 30)
                solution.push(i + ",2");
        };

        for (var i in pu.line) {
            // Ignoring the half cells standred line marks
            // [ZW] Not sure about the logic for this either, why is this only
            // done if "ignore given line segments" is *not* checked?
            if (!line_ignore) {
                let cells = i.split(",");
                if (this.cellsoutsideFrame.includes(parseInt(cells[0])) &&
                    this.cellsoutsideFrame.includes(parseInt(cells[1]))) {
                    continue;
                }
            }
            check_line(i, 'line');
        }

        return solution;
    }

    get_edge_solution(edge_ignore, edge_exact) {
        let pu = this.pu_a;
        let solution = [];
        // Make a helper function to add an individual line segment based on the options chosen
        let check_edge = (i, type) => {
            let l = pu[type][i];

            if (edge_exact) {
                if (i.includes(',')) {
                    solution.push(i + "," + l);
                }
                return;
            }

            if (edge_ignore) {
                // ignore the edge if its on the border (suitable for araf, pentominous type of puzzles)
                if ((this.frame[i] && this.frame[i] === 2) ||
                    (this["pu_q"][type][i] && this["pu_q"][type][i] === 2))
                    return;
            }

            // Look for green or double edges, or if the user has ignored styles,
            // double or anything-but-double (making sure that this is an actual
            // segment and not an X or something)
            if (l === 3 || (this.settings.ignore_line_style && l !== 30 && i.includes(',')))
                solution.push(i + ",1");
            else if (l === 30)
                solution.push(i + ",2");
        };

        for (var i in pu.lineE)
            check_edge(i, 'lineE');

        let found = this.tags.some(r => this.surface_2_edge_types.includes(r));
        if (found && this.gridtype === 'square') {
            // find out the grid position using the frame data
            // Note this section of code will work only if thick border frame exists
            if (typeof this.row_start == "undefined") {
                // Find top left corner and bottom right corner
                let topleft = 9999,
                    bottomright = 0,
                    numbers;
                for (var i in this.frame) {
                    if (i in this.pu_q.deletelineE) {
                        continue;
                    }
                    numbers = i.split(",");
                    if (topleft >= parseInt(numbers[0])) {
                        topleft = parseInt(numbers[0]);
                    }
                    if (bottomright <= parseInt(numbers[1])) {
                        bottomright = parseInt(numbers[1]);
                    }
                }
                // finding row and column indices
                let pointA, pointB;
                pointA = topleft - (this.nx0 * this.ny0);
                this.col_start = (pointA % this.nx0) - 1; //column
                this.row_start = parseInt(pointA / this.nx0) - 1; //row
                pointB = bottomright - (this.nx0 * this.ny0);
                this.col_end = (pointB % this.nx0) - 1; //column
                this.row_end = parseInt(pointB / this.nx0) - 1; //row
            }

            let present_cell, right_cell, down_cell;
            for (var j = 2 + this.row_start; j < this.row_end + 2; j++) {
                for (var i = 2 + this.col_start; i < this.col_end + 2; i++) {
                    present_cell = i + j * (this.nx0);
                    right_cell = present_cell + 1;
                    down_cell = Math.max(...this.point[present_cell].adjacent);
                    if (i != this.col_end + 1) {
                        if (pu.surface[present_cell] &&
                            pu.surface[right_cell] &&
                            (pu.surface[present_cell] !== pu.surface[right_cell])) {
                            let imp_edge = this.point[present_cell].surround[1] + ',' + this.point[present_cell].surround[2];
                            if (this["pu_q"].lineE[imp_edge] && this["pu_q"].lineE[imp_edge] === 2) {
                                // ignore given edges
                            } else {
                                solution.push(imp_edge + ',1');
                            }
                        }
                    }
                    if (j != this.row_end + 1) {
                        if (pu.surface[present_cell] &&
                            pu.surface[down_cell] &&
                            (pu.surface[present_cell] !== pu.surface[down_cell])) {
                            let imp_edge = this.point[present_cell].surround[3] + ',' + this.point[present_cell].surround[2];
                            if (this["pu_q"].lineE[imp_edge] && this["pu_q"].lineE[imp_edge] === 2) {
                                // ignore given edges
                            } else {
                                solution.push(imp_edge + ',1');
                            }
                        }
                    }
                }
            }
        }
        // Remove duplicates
        return [...new Set(solution)];
    }

    make_solution() {
        let checkall = this.checkall_status();

        if (!this.multisolution) {
            let surface_exact = this.setting("sol_surface_exact");
            let line_exact = this.setting("sol_loopline_exact");
            let edge_exact = this.setting("sol_loopedge_exact");

            let line_ignore = this.setting("sol_ignoreloopline");
            let edge_ignore = this.setting("sol_ignoreborder");

            // 0 - shading
            // 1 - Line / FreeLine
            // 2 - Edge / FreeEdge
            // 3 - Wall
            // 4 - Number
            // 5 - Symbol
            var sol = [
                [],
                [],
                [],
                [],
                [],
                []
            ];

            var pu = "pu_a";

            if (this.setting("sol_surface") === true || surface_exact || checkall) {
                sol[0] = this.get_surface_solution(surface_exact);
            }

            // Why on earth is this put in the same list as the surface information?
            if (this.setting("sol_square") === true || checkall) {
                for (var i in this[pu].symbol) {
                    if (this[pu].symbol[i][0] === 2 && this[pu].symbol[i][1] === "square_LL") {
                        if (sol[0].indexOf(i) === -1) {
                            sol[0].push(i);
                        }
                    }
                }
            }

            if (this.setting("sol_loopline") === true ||
                line_exact || line_ignore || checkall) {
                sol[1] = this.get_line_solution(line_ignore, line_exact);
            }

            if (this.setting("sol_loopedge") === true ||
                edge_exact || edge_ignore || checkall) {
                // for newer links, if loop edge is selected, automatically ignore the given border/edge elements
                if (this.version_gt(2, 26, 20)) {
                    if (!edge_ignore && !checkall) {
                        edge_ignore = true;
                    }
                }

                sol[2] = this.get_edge_solution(edge_ignore, edge_exact);
            }

            if (this.setting("sol_wall") === true || checkall) {
                for (var i in this[pu].wall) {
                    if (this[pu].wall[i] === 3) {
                        sol[3].push(i);
                    }
                }
            }

            if (this.setting("sol_number") === true || checkall) {
                for (var i in this[pu].number) {
                    if (this["pu_q"].number[i] && this["pu_q"].number[i][1] === 1 && (this["pu_q"].number[i][2] === "1" || this["pu_q"].number[i][2] === "10")) {
                        // (Black) and (Normal or L) in Problem mode then ignore
                    } else {
                        // Sudoku only one number and multiple digits in same cell should not be considered, this is for single digit obtained from candidate submode
                        if (this[pu].number[i][2] === "7") {
                            // (Green or light blue or dark blue or red)
                            if (this[pu].number[i][1] === 2 || this[pu].number[i][1] === 8 || this[pu].number[i][1] === 9 || this[pu].number[i][1] === 10) {
                                var sum = 0,
                                    a;
                                for (var j = 0; j < 10; j++) {
                                    if (this[pu].number[i][0][j] === 1) {
                                        sum += 1;
                                        a = j + 1;
                                    }
                                }
                                if (sum === 1) {
                                    sol[4].push(i + "," + a);
                                }
                            }
                        } else if (!isNaN(this[pu].number[i][0]) || !this[pu].number[i][0].match(/[^A-Za-z]+/)) {
                            // ((Green or light blue or dark blue or red) and (Normal, M, S, L))
                            if ((this[pu].number[i][1] === 2 || this[pu].number[i][1] === 8 || this[pu].number[i][1] === 9 || this[pu].number[i][1] === 10) &&
                                (this[pu].number[i][2] === "1" || this[pu].number[i][2] === "5" || this[pu].number[i][2] === "6" || this[pu].number[i][2] === "10")) {
                                if (this.tags.includes("alphabet")) {
                                    let alphabet = this[pu].number[i][0];
                                    if (alphabet.match(/[a-zA-Z]/g)) {
                                        sol[4].push(i + "," + alphabet.toLowerCase());
                                    }
                                } else {
                                    sol[4].push(i + "," + this[pu].number[i][0]);
                                }
                            }
                        } else if (this.tags.includes("non-alphanumeric")) {
                            // ((Green or light blue or dark blue or red) and (Normal, M, S, L))
                            if ((this[pu].number[i][1] === 2 || this[pu].number[i][1] === 8 || this[pu].number[i][1] === 9 || this[pu].number[i][1] === 10) &&
                                (this[pu].number[i][2] === "1" || this[pu].number[i][2] === "5" || this[pu].number[i][2] === "6" || this[pu].number[i][2] === "10")) {
                                sol[4].push(i + "," + this[pu].number[i][0]);
                            }
                        }
                    }
                }

                // Tight Fit Sudoku
                if (this.tags.includes("tightfit")) {
                    for (var i in this[pu].numberS) {
                        if (!isNaN(this[pu].numberS[i][0]) || !this[pu].numberS[i][0].match(/[^A-Za-z]+/)) {
                            // (Green or light blue or dark blue or red)
                            if ((this[pu].numberS[i][1] === 2 || this[pu].numberS[i][1] === 8 || this[pu].numberS[i][1] === 9 || this[pu].numberS[i][1] === 10)) {
                                sol[4].push(i + "," + this[pu].numberS[i][0]);
                            }
                        }
                    }
                }
            }

            for (var i in this[pu].symbol) {
                switch (this[pu].symbol[i][1]) {
                    case "circle_M":
                        if (this.setting("sol_circle") === true || checkall) {
                            if (this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 2) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "A");
                            }
                        }
                        break;
                    case "tri":
                        if (this.setting("sol_tri") === true || checkall) {
                            if (this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 4) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "B");
                            }
                        }
                        break;
                    case "arrow_S":
                        if (this.setting("sol_arrow") === true || checkall) {
                            if (this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 8) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "C");
                            }
                        }
                        break;
                    case "battleship_B":
                        if (this.setting("sol_battleship") === true || checkall) {
                            if (this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 6) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "D");
                            }
                        }
                        break;
                    case "battleship_B+":
                        if (this.setting("sol_battleship") === true || checkall) {
                            if (this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 4) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "D+");
                            }
                        }
                        break;
                    case "star": //any star
                        if (this.setting("sol_star") === true || checkall) {
                            if (this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 3) {
                                sol[5].push(i + "," + 1 + "E");
                            }
                        }
                        break;
                    case "tents":
                        if (this.setting("sol_tent") === true || checkall) {
                            if (this[pu].symbol[i][0] === 2) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "F");
                            }
                        }
                        break;
                    case "math":
                    case "math_G":
                        if (this.setting("sol_math") === true || checkall) {
                            if (this[pu].symbol[i][0] === 2 || this[pu].symbol[i][0] === 3) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "G");
                            }
                        }
                        break;
                    case "sun_moon":
                        if (this.setting("sol_akari") === true || checkall) {
                            if (this[pu].symbol[i][0] === 3) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "H");
                            }
                        }
                        if (this.setting("sol_mine") === true || checkall) {
                            if (this[pu].symbol[i][0] === 4 || this[pu].symbol[i][0] === 5) {
                                sol[5].push(i + "," + this[pu].symbol[i][0] + "I");
                            }
                        }
                        break;
                }
            }

            for (var i = 0; i < 6; i++) {
                sol[i] = sol[i].sort();
            }
        } else {
            // store multiple solutions

            var sol = [];
            var pu = "pu_a";
            var sol_count = -1; // as list indexing starts at 0

            // Find all checkboxes in the OR mode that are checked, and get the modes for each
            // by slicing out the first 7 characters ("sol_or_")
            let settingstatus_or = this.orSettingIds();

            // loop through and check which "OR" settings are selected
            for (let sol_id of settingstatus_or) {
                // incrementing solution count by 1
                sol_count++;

                let temp_sol = [];

                switch (sol_id) {
                    case "surface":
                        temp_sol = this.get_surface_solution(false);
                        sol[sol_count] = temp_sol;
                        break;
                    case "surface_exact":
                        temp_sol = this.get_surface_solution(true);
                        sol[sol_count] = temp_sol;
                        break;
                    case "number":
                        for (var i in this[pu].number) {
                            if (this["pu_q"].number[i] && this["pu_q"].number[i][1] === 1 && (this["pu_q"].number[i][2] === "1" || this["pu_q"].number[i][2] === "10")) {
                                // (Black) and (Normal or L) in Problem mode then ignore
                            } else {
                                // Sudoku only one number and multiple digits in same cell should not be considered, this is for single digit obtained from candidate submode
                                if (this[pu].number[i][2] === "7") {
                                    // (Green or light blue or dark blue or red)
                                    if (this[pu].number[i][1] === 2 || this[pu].number[i][1] === 8 || this[pu].number[i][1] === 9 || this[pu].number[i][1] === 10) {
                                        var sum = 0,
                                            a;
                                        for (var j = 0; j < 10; j++) {
                                            if (this[pu].number[i][0][j] === 1) {
                                                sum += 1;
                                                a = j + 1;
                                            }
                                        }
                                        if (sum === 1) {
                                            temp_sol.push(i + "," + a);
                                        }
                                    }
                                } else if (!isNaN(this[pu].number[i][0]) || !this[pu].number[i][0].match(/[^A-Za-z]+/)) {
                                    // ((Green or light blue or dark blue or red) and (Normal, M, S, L))
                                    if ((this[pu].number[i][1] === 2 || this[pu].number[i][1] === 8 || this[pu].number[i][1] === 9 || this[pu].number[i][1] === 10) &&
                                        (this[pu].number[i][2] === "1" || this[pu].number[i][2] === "5" || this[pu].number[i][2] === "6" || this[pu].number[i][2] === "10")) {
                                        if (this.tags.includes("alphabet")) {
                                            let alphabet = this[pu].number[i][0];
                                            if (alphabet.match(/[a-zA-Z]/g)) {
                                                temp_sol.push(i + "," + alphabet.toLowerCase());
                                            }
                                        } else {
                                            temp_sol.push(i + "," + this[pu].number[i][0]);
                                        }
                                    }
                                } else if (this.tags.includes("non-alphanumeric")) {
                                    // ((Green or light blue or dark blue or red) and (Normal, M, S, L))
                                    if ((this[pu].number[i][1] === 2 || this[pu].number[i][1] === 8 || this[pu].number[i][1] === 9 || this[pu].number[i][1] === 10) &&
                                        (this[pu].number[i][2] === "1" || this[pu].number[i][2] === "5" || this[pu].number[i][2] === "6" || this[pu].number[i][2] === "10")) {
                                        temp_sol.push(i + "," + this[pu].number[i][0]);
                                    }
                                }
                            }
                        }

                        // Tight Fit Sudoku
                        if (this.tags.includes("tightfit")) {
                            for (var i in this[pu].numberS) {
                                if (!isNaN(this[pu].numberS[i][0]) || !this[pu].numberS[i][0].match(/[^A-Za-z]+/)) {
                                    // (Green or light blue or dark blue or red)
                                    if ((this[pu].numberS[i][1] === 2 || this[pu].numberS[i][1] === 8 || this[pu].numberS[i][1] === 9 || this[pu].numberS[i][1] === 10)) {
                                        temp_sol.push(i + "," + this[pu].numberS[i][0]);
                                    }
                                }
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "loopline_exact":
                        sol[sol_count] = this.get_line_solution(true, true);
                        break;
                    case "loopline":
                        sol[sol_count] = this.get_line_solution(true, false);
                        break;
                    case "loopedge_exact":
                        sol[sol_count] = this.get_edge_solution(true, true);
                        break;
                    case "loopedge":
                        sol[sol_count] = this.get_edge_solution(true, false);
                        break;
                    case "wall":
                        for (var i in this[pu].wall) {
                            if (this[pu].wall[i] === 3) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "square":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "square_LL" && this[pu].symbol[i][0] === 2) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "circle":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "circle_M" &&
                                this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 2) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "tri":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "tri" &&
                                this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 4) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "arrow":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "arrow_S" &&
                                this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 8) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "math":
                        for (var i in this[pu].symbol) {
                            if ((this[pu].symbol[i][1] === "math" || this[pu].symbol[i][1] === "math_G") &&
                                (this[pu].symbol[i][0] === 2 || this[pu].symbol[i][0] === 3)) {
                                temp_sol.push(i + "," + this[pu].symbol[i][0]);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "battleship":
                        for (var i in this[pu].symbol) {
                            if ((this[pu].symbol[i][1] === "battleship_B" &&
                                    this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 6) ||
                                (this[pu].symbol[i][1] === "battleship_B+" &&
                                    this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 4)) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "tent":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "tents" &&
                                this[pu].symbol[i][0] === 2) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "star":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "star" &&
                                this[pu].symbol[i][0] >= 1 && this[pu].symbol[i][0] <= 3) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "akari":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "sun_moon" &&
                                this[pu].symbol[i][0] === 3) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                    case "mine":
                        for (var i in this[pu].symbol) {
                            if (this[pu].symbol[i][1] === "sun_moon" &&
                                (this[pu].symbol[i][0] === 4 || this[pu].symbol[i][0] === 5)) {
                                temp_sol.push(i);
                            }
                        }
                        sol[sol_count] = temp_sol;
                        break;
                }
            }

            for (var i = 0; i < sol.length; i++) {
                sol[i] = sol[i].sort();
            }
        }
        return sol;
    }
};
