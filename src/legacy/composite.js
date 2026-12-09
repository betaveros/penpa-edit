// Composite-mode gestures (Black/dot, Line x, Yajilin, Star Battle, ...).
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_p.js and
// class_square.js, MIT, (c) Opt-Pan and Swaroop Guggilam) by
// tools/port_composite.py. These methods expect Penpa's `pu` object as
// `this`; host.js supplies that shape on top of the new model.
// Regenerate rather than hand-edit.

const STAR_DOTS_DISABLED = 3, STAR_DOTS_LOW = 2;

export class CompositeMethods {
    mouse_combi(x, y, num) {
        switch (this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][0]) {
            case "linex":
            case "edgex":
            case "linedir":
                if (this.mouse_click === 2 || this.ondown_key === "touchstart") {
                    num = this.coord_p_edgex(x, y, 0.3);
                } else {
                    num = this.coord_p_edgex(x, y, 0.01);
                }
                break;
            case "edgexoi":
            case "tents":
                if (this.mouse_click === 2 || this.ondown_key === "touchstart") {
                    num = this.coord_p_edgex(x, y, 0.3);
                } else {
                    num = this.coord_p_edgex(x, y, 0.01);
                }
                break;
        }
        if (this.mouse_mode === "down_left") {
            switch (this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][0]) {
                case "blpo":
                    this.re_combi_blpo(num);
                    break;
                case "blwh":
                    this.re_combi_blwh(num);
                    break;
                case "shaka":
                    this.re_combi_shaka(x, y, num);
                    break;
                case "linex":
                    if (this.ondown_key === "touchstart") {
                        this.re_combi_cross_downright(num);
                    } else {
                        this.re_combi_linex(num);
                    }
                    break;
                case "linedir":
                    if (this.ondown_key === "touchstart") {
                        this.re_combi_linedir_downright(x, y, num);
                    } else {
                        this.re_combi_linedir(num);
                    }
                    break;
                case "lineox":
                    this.re_combi_lineox(num);
                    break;
                case "edgex":
                    if (this.ondown_key === "touchstart") {
                        this.re_combi_cross_downright(num, "lineE");
                    } else {
                        this.re_combi_edgex(num);
                    }
                    break;
                case "edgexoi":
                    if (this.ondown_key === "touchstart") {
                        this.re_combi_cross_downright(num, "lineE");
                    } else {
                        this.re_combi_edgexoi(num);
                    }
                    break;
                case "yajilin":
                    this.re_combi_yajilin(num);
                    break;
                case "hashi":
                    this.re_combi_hashi(num);
                    break;
                case "rassisillai":
                    this.re_combi_rassisillai(num);
                    break;
                case "edgesub":
                    this.re_combi_edgesub(num);
                    break;
                case "battleship":
                    this.re_combi_battleship(x, y, num);
                    break;
                case "star":
                    if (this.ondown_key === "mousedown") { // do only star when on laptop
                        this.re_combi_star_reduced(num);
                    } else {
                        if (this.settings.starbattle_dots === STAR_DOTS_DISABLED) {
                            num = this.coord_p_edgex_star(x, y, 0);
                        } else if (this.settings.starbattle_dots === STAR_DOTS_LOW) {
                            num = this.coord_p_edgex_star(x, y, 0.2);
                        }
                        this.re_combi_star(num); // Behave as normal when ipad and phone
                    }
                    break;
                case "tents":
                    if (this.ondown_key === "touchstart") {
                        this.re_combi_cross_downright(num);
                    } else {
                        this.re_combi_tents(num);
                    }
                    break;
                case "magnets":
                    this.re_combi_magnets(num);
                    break;
                case "mines":
                    if (this.ondown_key === "mousedown") { // do only mine when on laptop
                        this.re_combi_mines_reduced(num);
                    } else {
                        this.re_combi_mines(num); // Behave as normal when ipad and phone
                    }
                    break;
                case "doublemines":
                    if (this.ondown_key === "mousedown") { // do only mine when on laptop
                        this.re_combi_doublemines_reduced(num);
                    } else {
                        this.re_combi_doublemines(num); // Behave as normal when ipad and phone
                    }
                    break;
                case "akari":
                    this.re_combi_akari(num);
                    break;
                case "arrowS":
                    this.re_combi_arrowS(x, y, num);
                    break;
                case "numfl":
                    this.re_combi_numfl(x, y, num);
                    break;
                case "alfl":
                    this.re_combi_alfl(x, y, num);
                    break;
            }
        } else if (this.mouse_mode === "down_right") {
            switch (this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][0]) {
                case "blpo":
                    this.re_combi_blpo_downright(num);
                    break;
                case "blwh":
                    this.re_combi_blwh_downright(num);
                    break;
                case "linex":
                    this.re_combi_cross_downright(num);
                    break;
                case "linedir":
                    this.re_combi_linedir_downright(x, y, num);
                    break;
                case "lineox":
                    this.re_combi_lineox(num);
                    break;
                case "edgex":
                case "edgexoi":
                    this.re_combi_cross_downright(num, "lineE");
                    break;
                case "tents":
                    this.re_combi_cross_downright(num);
                    break;
                case "yajilin":
                    this.re_combi_yajilin_downright(num);
                    break;
                case "hashi":
                    this.re_combi_hashi(num);
                    break;
                case "rassisillai":
                    this.re_combi_rassisillai_downright(num);
                    break;
                case "akari":
                    this.re_combi_akari_downright(num);
                    break;
                case "star":
                    if (this.settings.starbattle_dots === STAR_DOTS_DISABLED) {
                        num = this.coord_p_edgex_star(x, y, 0);
                    } else if (this.settings.starbattle_dots === STAR_DOTS_LOW) {
                        num = this.coord_p_edgex_star(x, y, 0.2);
                    }
                    this.re_combi_star_downright(num);
                    break;
                case "magnets":
                    this.re_combi_magnets_downright(num);
                    break;
                case "mines":
                case "doublemines":
                    this.re_combi_mines_downright(num);
                    break;
                case "battleship":
                    this.re_combi_battleship_downright(num);
                    break;
            }
        } else if (this.mouse_mode === "move") {
            switch (this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][0]) {
                case "blpo":
                    this.re_combi_blpo_move(num);
                    break;
                case "blwh":
                    this.re_combi_blwh_move(num);
                    break;
                case "shaka":
                    this.re_combi_shaka_move(x, y, num);
                    break;
                case "linex":
                    this.re_combi_linex_move(num);
                    break;
                case "linedir":
                    this.re_combi_linedir_move(x, y, num);
                    break;
                case "lineox":
                    this.re_combi_lineox_move(num);
                    break;
                case "edgex":
                    this.re_combi_edgex_move(num);
                    break;
                case "edgexoi":
                    this.re_combi_edgexoi_move(num);
                    break;
                case "yajilin":
                    this.re_combi_yajilin_move(num);
                    break;
                case "hashi":
                    this.re_combi_hashi_move(num);
                    break;
                case "rassisillai":
                    this.re_combi_rassisillai_move(num);
                    break;
                case "edgesub":
                    this.re_combi_edgesub_move(num);
                    break;
                case "battleship":
                    this.re_combi_battleship_move(x, y, num);
                    break;
                case "star":
                    this.re_combi_star_move(num);
                    break;
                case "tents":
                    this.re_combi_tents_move(num);
                    break;
                case "mines":
                case "doublemines":
                    this.re_combi_mines_move(num);
                    break;
                case "akari":
                    this.re_combi_akari_move(num);
                    break;
                case "arrowS":
                    this.re_combi_arrowS_move(x, y, num);
                    break;
                case "numfl":
                    this.re_combi_numfl_move(x, y, num);
                    break;
                case "alfl":
                    this.re_combi_alfl_move(x, y, num);
                    break;
            }
        } else if (this.mouse_mode === "up") {
            switch (this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][0]) {
                case "blpo":
                case "blwh":
                case "linex":
                case "star":
                case "mines":
                case "doublemines":
                case "magnets":
                    this.drawing_mode = -1;
                    break;
                case "linedir":
                    this.re_combi_linedir_up(x, y, num);
                    break;
                case "edgesub":
                    this.drawing_mode = -1;
                    this.drawing_move = -1;
                    this.last = -1;
                    break;
                case "lineox":
                    this.re_combi_lineox_up(num);
                    break;
                case "edgex":
                    this.re_combi_edgex_up(num);
                    break;
                case "edgexoi":
                    this.re_combi_edgexoi_up(num);
                    break;
                case "yajilin":
                    if (this.ondown_key === "mousedown") {
                        this.re_combi_yajilin_up_reduced(num); // moved the dot to right click
                    } else {
                        this.re_combi_yajilin_up(num); // on ipad/mobile behave as usual
                    }
                    break;
                case "hashi":
                    this.re_combi_hashi_up(num);
                    break;
                case "rassisillai":
                    if (this.ondown_key === "mousedown") {
                        this.re_combi_rassisillai_up_reduced(num); // moved the dot to right click
                    } else {
                        this.re_combi_rassisillai_up(num); // on ipad/mobile behave as usual
                    }
                    break;
                case "tents":
                    this.re_combi_tents_up(num);
                    break;
                case "akari":
                    if (this.ondown_key === "mousedown") {
                        this.re_combi_akari_up_reduced(num); // moved the dot to right click
                    } else {
                        this.re_combi_akari_up(num); // on ipad/mobile behave as usual
                    }
                    break;
                case "shaka":
                    this.re_combi_shaka_up(num);
                    break;
                case "arrowS":
                    this.re_combi_arrowS_up(num);
                    break;
                case "battleship":
                    this.re_combi_battleship_up(x, y, num);
                    break;
                case "numfl":
                    this.re_combi_numfl_up(num);
                    break;
                case "alfl":
                    this.re_combi_alfl_up(num);
                    break;
            }
        } else if (this.mouse_mode === "out") {
            this.drawing = false;
            this.drawing_mode = -1;
            this.last = -1;
        }
    }

    re_combi_blpo(num) {
        if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
            this.set_surface(num, 1, undefined);
            this.drawing_mode = 1;
        } else if (this[this.mode.qa].surface[num] === 1) {
            this.remove_surface(num);
            this.set_value("symbol", num, [8, "ox_B", 2]);
            this.drawing_mode = 2;
        } else if (this[this.mode.qa].symbol[num][0] === 8) {
            this.remove_value("symbol", num);
            this.drawing_mode = 0;
        }
        this.redraw();
    }

    re_combi_blpo_downright(num) {
        if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
            this.set_value("symbol", num, [8, "ox_B", 2]);
            this.drawing_mode = 2;
        } else if (this[this.mode.qa].surface[num] === 1) {
            this.remove_surface(num);
            this.drawing_mode = 0;
        } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 8) {
            this.remove_value("symbol", num);
            this.set_surface(num, 1, undefined);
            this.drawing_mode = 1;
        }
        this.redraw();
    }

    re_combi_blpo_move(num) {
        if (num != this.last) {
            if (this.drawing_mode === 1) {
                if (this[this.mode.qa].symbol[num])
                    this.remove_value("symbol", num);
                this.set_surface(num, 1, undefined);
            } else if (this.drawing_mode === 2) {
                if (this[this.mode.qa].surface[num])
                    this.remove_surface(num);
                this.set_value("symbol", num, [8, "ox_B", 2]);
            } else if (this.drawing_mode === 0) {
                if (this[this.mode.qa].surface[num])
                    this.remove_surface(num);
                if (this[this.mode.qa].symbol[num])
                    this.remove_value("symbol", num);
            }
            this.last = num;
        }
        this.redraw();
    }

    re_combi_blwh(num) {
        if ((this.mode.qa === "pu_q") || (this.mode.qa === "pu_a" && !this["pu_q"].symbol[num])) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [1, "circle_M", 2];
                this.record_replay("symbol", num);
                this.drawing_mode = 1;
            } else if (this[this.mode.qa].symbol[num][0] === 1) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [2, "circle_M", 2];
                this.record_replay("symbol", num);
                this.drawing_mode = 2;
            } else if (this[this.mode.qa].symbol[num][0] === 2) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 0;
            }
            this.redraw();
        }
    }

    re_combi_blwh_downright(num) {
        if ((this.mode.qa === "pu_q") || (this.mode.qa === "pu_a" && !this["pu_q"].symbol[num])) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [2, "circle_M", 2];
                this.record_replay("symbol", num);
                this.drawing_mode = 2;
            } else if (this[this.mode.qa].symbol[num][0] === 2) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [1, "circle_M", 2];
                this.record_replay("symbol", num);
                this.drawing_mode = 1;
            } else if (this[this.mode.qa].symbol[num][0] === 1) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 0;
            }
            this.redraw();
        }
    }

    re_combi_blwh_move(num) {
        if ((this.mode.qa === "pu_q") || (this.mode.qa === "pu_a" && !this["pu_q"].symbol[num])) {
            if (this.drawing_mode === 1) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [1, "circle_M", 2];
                this.record_replay("symbol", num);
            } else if (this.drawing_mode === 2) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [2, "circle_M", 2];
                this.record_replay("symbol", num);
            } else if (this.drawing_mode === 0) {
                if (this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
            }
            this.redraw();
        }
    }

    re_combi_shaka(x, y, num) {
        if (this.types[0].indexOf(this.point[num].type) !== -1) {
            this.last = num;
            this.lastx = x;
            this.lasty = y;
            this.drawing_mode = 1;
        }
    }

    re_combi_shaka_move(x, y, num) {
        var arrowdirection;
        if (this.drawing_mode === 1) {
            if ((x - this.lastx) ** 2 + (y - this.lasty) ** 2 > (0.3 * this.size) ** 2) {
                arrowdirection = this.direction_arrow4(x, y, this.lastx, this.lasty);
            } else {
                return;
            }
            this.record("symbol", this.last);
            if (this[this.mode.qa].symbol[this.last] && this[this.mode.qa].symbol[this.last][0] === arrowdirection && this[this.mode.qa].symbol[this.last][1] === "tri") {
                delete this[this.mode.qa].symbol[this.last];
            } else {
                this[this.mode.qa].symbol[this.last] = [arrowdirection, "tri", 1];
            }
            this.record_replay("symbol", this.last);
            this.drawing_mode = -1;
            this.last = -1;
            this.redraw();
        }
    }

    re_combi_shaka_up(num) {
        if (this.types[0].indexOf(this.point[num].type) !== -1 && this.last === num) {
            if (!this[this.mode.qa].symbol[num] || (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][1] === "tri")) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [8, "ox_B", 2];
                this.record_replay("symbol", num);
            } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 8) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
            this.redraw();
        }
        this.drawing_mode = -1;
        this.last = -1;
    }

    re_combi_linex(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
        this.redraw();
    }

    re_combi_linex_move(num) {
        if (this.drawing_mode != -1 &&
            this.mouse_click !== 2 &&
            this.types[0].indexOf(this.point[num].type) !== -1) {
            let line_style = this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][1];
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "line";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        } else if ((this.types[2].indexOf(this.point[num].type) !== -1) && (this.ondown_key === "mousedown")) {
            if (this.drawing_mode == 52) {
                if (!this[this.mode.qa].line[num]) { // Insert cross
                    this.record("line", num);
                    this[this.mode.qa].line[num] = 98;
                    this.record_replay("line", num);
                }
            } else if (this.drawing_mode == 50) {
                if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                    this.record("line", num);
                    delete this[this.mode.qa].line[num];
                    this.record_replay("line", num);
                }
            }
            this.redraw();
        }
    }

    re_combi_lineox(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
    }

    re_combi_lineox_move(num) {
        if (this.drawing_mode != -1 && this.types[0].indexOf(this.point[num].type) !== -1) {
            let line_style = this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][1];
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "line";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);

                // To track if user is drawing line or just placing symbols
                this.linedrawing = true;
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_lineox_up(num) {
        let firstsymbol = [1, "ox_E", 2];
        let secondsymbol = [4, "ox_E", 2];

        // If its right click up event then reverse the order of symbols
        if (this.mouse_click_last === 2) {
            firstsymbol = [4, "ox_E", 2];
            secondsymbol = [1, "ox_E", 2];
        }

        if (this.types[0].indexOf(this.point[num].type) !== -1 && this.last === num && this.first === num && !this.linedrawing) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = firstsymbol;
                this.record_replay("symbol", num);
            } else if (this[this.mode.qa].symbol[num][0] === firstsymbol[0]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = secondsymbol;
                this.record_replay("symbol", num);
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
        }
        this.drawing_mode = -1;
        this.linedrawing = false;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_linedir(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
    }

    re_combi_linedir_get_arrow_side(num, dir) {
        // up down left right
        const dirs = [
            [6, "inequality", 2],
            [8, "inequality", 2],
            [5, "inequality", 2],
            [7, "inequality", 2]
        ];

        // neighbor - up down left right
        let side = this.point[num].neighbor[dir];
        let arrowdir = dirs[dir];
        return [arrowdir, side];
    }

    re_combi_linedir_make_arrow(num, dir) {
        let [arrowdir, side] = this.re_combi_linedir_get_arrow_side(num, dir);

        if (this.drawing_mode === 0) { // In delete mode
            if (this[this.mode.qa].line[side])
                this.remove_value("line", side);
            if (this[this.mode.qa].symbol[side])
                this.remove_value("symbol", side);
        } else if (!this[this.mode.qa].line[side] && !this[this.mode.qa].symbol[side]) { // Insert symbol
            this.record("symbol", side);
            this[this.mode.qa].symbol[side] = arrowdir;
            this.record_replay("symbol", side);
        } else if (this[this.mode.qa].line[side]) { // If cross, delete cross and insert symbol
            this.record("line", side);
            delete this[this.mode.qa].line[side];
            this.record_replay("line", side);
            this.record("symbol", side);
            this[this.mode.qa].symbol[side] = arrowdir;
            this.record_replay("symbol", side);
        } else if (this[this.mode.qa].symbol[side]) { // If symbol in wrong direction, update symbol
            if (this[this.mode.qa].symbol[side][0] !== arrowdir[0]) {
                this.record("symbol", side);
                this[this.mode.qa].symbol[side] = arrowdir;
                this.record_replay("symbol", side);
            }
        }
    }

    re_combi_linedir_move(x, y, num) {
        let leftdir = [5, "inequality", 2];
        let rightdir = [7, "inequality", 2];
        let updir = [6, "inequality", 2];
        let downdir = [8, "inequality", 2];
        let horizontal = (this.point[num].type === 2);
        let vertical = (this.point[num].type === 3);
        let center = (this.point[num].type === 0);
        let drawing_modes = [50, 52, 53, 54, 55, 56];

        if (this.drawing_mode != -1 &&
            this.mouse_click !== 2 &&
            center) {
            // Left click and drag or touchdown and drag
            let line_style = 3;
            let array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "line";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        } else if ((horizontal || vertical) && (this.ondown_key === "mousedown")) {
            // Modes
            // 56 - insert cross
            // 55 - delete cross and Insert updir
            // 54 - delete updir and insert downdir
            // 53 - delete cross and insert leftdir
            // 52 - delete leftdir and insert rightdir
            // 50 - delete last symbol
            if (this.drawing_mode == 56) {
                if (!this[this.mode.qa].symbol[num] && !this[this.mode.qa].line[num]) { // Insert cross
                    this.record("line", num);
                    this[this.mode.qa].line[num] = 98;
                    this.record_replay("line", num);
                }
            } else if (this.drawing_mode == 50) {
                if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                    this.record("line", num);
                    delete this[this.mode.qa].line[num];
                    this.record_replay("line", num);
                } else if (this[this.mode.qa].symbol[num]) { // Remove Symbol
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
            }
            this.redraw();
        }
    }

    re_combi_linedir_downright(x, y, num) {
        let leftdir = [5, "inequality", 2];
        let rightdir = [7, "inequality", 2];
        let updir = [6, "inequality", 2];
        let downdir = [8, "inequality", 2];
        let horizontal = (this.point[num].type === 2);
        let vertical = (this.point[num].type === 3);

        if (horizontal) {
            if (!this[this.mode.qa].line[num] && !this[this.mode.qa].symbol[num]) { // Insert cross
                this.record("line", num);
                this[this.mode.qa].line[num] = 98;
                this.record_replay("line", num);
                this.drawing_mode = 56;
            } else if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                this.record("line", num);
                delete this[this.mode.qa].line[num];
                this.record_replay("line", num);
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = updir;
                this.record_replay("symbol", num);
                this.drawing_mode = 55;
            } else if (this[this.mode.qa].symbol[num][0] === updir[0]) { // symbol in other direction
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = downdir;
                this.record_replay("symbol", num);
                this.drawing_mode = 54;
            } else { // Remove symbol
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 50;
            }
        } else if (vertical) {
            if (!this[this.mode.qa].line[num] && !this[this.mode.qa].symbol[num]) { // Insert cross
                this.record("line", num);
                this[this.mode.qa].line[num] = 98;
                this.record_replay("line", num);
                this.drawing_mode = 56;
            } else if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                this.record("line", num);
                delete this[this.mode.qa].line[num];
                this.record_replay("line", num);
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = leftdir;
                this.record_replay("symbol", num);
                this.drawing_mode = 53;
            } else if (this[this.mode.qa].symbol[num][0] === leftdir[0]) { // Symbol in other direction
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = rightdir;
                this.record_replay("symbol", num);
                this.drawing_mode = 52;
            } else { // Remove symbol
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 50;
            }
        } else {
            this.drawing_mode = 100;
            this.first = num;
            this.last = num;
            this.lastx = x;
            this.lasty = y;
        }
        this.redraw();
    }

    re_combi_linedir_up(x, y, num) {
        // This feature is only for laptop
        // Right click drag from center of cell in the direction and will put a directed symbol on the edge
        if (this.drawing_mode == 100 &&
            this.mouse_click_last == 2 &&
            this.lastx != -1 &&
            this.lasty != -1) {
            let leftdir = [5, "inequality", 2];
            let rightdir = [7, "inequality", 2];
            let updir = [6, "inequality", 2];
            let downdir = [8, "inequality", 2];

            // for mouse right click drag/move
            let arrowdirection = -1;

            // get direction of the mouse drag/move
            if ((x - this.lastx) ** 2 + (y - this.lasty) ** 2 > (0.3 * this.size) ** 2) {
                arrowdirection = this.direction_loop4(x, y, this.lastx, this.lasty);
            }

            // 3 - right
            // 2 - left
            // 1 - down
            // 0 - up
            if (arrowdirection !== -1) {
                // neighbor - up down left right
                let side = this.point[this.last].neighbor[arrowdirection];
                let arrowdir;
                switch (arrowdirection) {
                    case 0:
                        arrowdir = updir;
                        break;
                    case 1:
                        arrowdir = downdir;
                        break;
                    case 2:
                        arrowdir = leftdir;
                        break;
                    case 3:
                        arrowdir = rightdir;
                        break;
                }
                if (!this[this.mode.qa].line[side] && !this[this.mode.qa].symbol[side]) { // Insert symbol
                    this.record("symbol", side);
                    this[this.mode.qa].symbol[side] = arrowdir;
                    this.record_replay("symbol", side);
                } else if (this[this.mode.qa].line[side]) { // If cross, delete cross and insert symbol
                    this.record("line", side);
                    delete this[this.mode.qa].line[side];
                    this.record_replay("line", side);
                    this.record("symbol", side);
                    this[this.mode.qa].symbol[side] = arrowdir;
                    this.record_replay("symbol", side);
                } else if (this[this.mode.qa].symbol[side]) { // If symbol in wrong direction, update symbol
                    if (this[this.mode.qa].symbol[side][0] !== arrowdir[0]) {
                        this.record("symbol", side);
                        this[this.mode.qa].symbol[side] = arrowdir;
                        this.record_replay("symbol", side);
                    } else {
                        this.record("symbol", side);
                        delete this[this.mode.qa].symbol[side];
                        this.record_replay("symbol", side);
                    }
                }
                this.redraw();
            }
        }
        this.drawing_mode = -1;
        this.last = -1;
        this.lastx = -1;
        this.lasty = -1;
    }

    re_combi_cross_downright(num, symboltype = "line") {
        if (this.point[num].type === 2 || this.point[num].type === 3 || this.point[num].type === 4) {
            if (symboltype === "line") {
                if (!this[this.mode.qa].line[num]) { // Insert cross
                    this.record(symboltype, num);
                    this[this.mode.qa].line[num] = 98;
                    this.record_replay(symboltype, num);
                    this.drawing_mode = 52;
                } else if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                    this.record(symboltype, num);
                    delete this[this.mode.qa].line[num];
                    this.record_replay(symboltype, num);
                    this.drawing_mode = 50;
                }
            } else {
                // Ignore if edge already exist
                // Do this only for square grids for now
                if (this.grid_is_square()) {

                    let neighbor1 = this.point[num].neighbor[0];
                    let neighbor2 = this.point[num].neighbor[1];
                    let edge_num;
                    let corners = this.point[neighbor2].surround;

                    // If difference is 1 then its left and right else its top and bottom
                    if (Math.abs(neighbor1 - neighbor2) === 1) {
                        edge_num = corners[0].toString() + "," + corners[3].toString();
                    } else {
                        edge_num = corners[0].toString() + "," + corners[1].toString();
                    }

                    if (!this[this.mode.qa].lineE[num] && !this[this.mode.qa].lineE[edge_num]) { // Insert cross
                        this.record(symboltype, num);
                        this[this.mode.qa].lineE[num] = 98;
                        this.record_replay(symboltype, num);
                        this.drawing_mode = 52;
                    } else if (this[this.mode.qa].lineE[num] === 98) { // Remove Cross
                        this.record(symboltype, num);
                        delete this[this.mode.qa].lineE[num];
                        this.record_replay(symboltype, num);
                        this.drawing_mode = 50;
                    }
                } else {
                    if (!this[this.mode.qa].lineE[num]) { // Insert cross
                        this.record(symboltype, num);
                        this[this.mode.qa].lineE[num] = 98;
                        this.record_replay(symboltype, num);
                        this.drawing_mode = 52;
                    } else if (this[this.mode.qa].lineE[num] === 98) { // Remove Cross
                        this.record(symboltype, num);
                        delete this[this.mode.qa].lineE[num];
                        this.record_replay(symboltype, num);
                        this.drawing_mode = 50;
                    }
                }
            }
        } else {
            this.drawing_mode = 100;
            this.first = num;
            this.last = num;
        }
        this.redraw();
    }

    re_combi_edgexoi(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
        this.redraw();
    }

    re_combi_edgexoi_move(num) {
        if (this.drawing_mode != -1 && this.point[num].type === 1) {
            let line_style = this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][1];
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "lineE";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_edgexoi_up(num) {
        let firstcolor = 7;
        let secondcolor = this.settings.secondcolor;

        // If its right click up event then reverse the order of colors
        if (this.mouse_click_last === 2) {
            firstcolor = this.settings.secondcolor;
            secondcolor = 7;
        }

        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].surface[num]) {
                this.set_surface(num, firstcolor, undefined);
            } else if (this[this.mode.qa].surface[num] === firstcolor) {
                this.set_surface(num, secondcolor, undefined);
            } else {
                this.remove_surface(num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_edgex(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
        this.redraw();
    }

    re_combi_edgex_move(num) {
        if (this.drawing_mode != -1 &&
            this.mouse_click != 2 &&
            this.point[num].type === 1) {
            let line_style = this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][1];
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "lineE";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        } else if ((this.point[num].type === 2 || this.point[num].type === 3) && (this.ondown_key === "mousedown")) {
            if (this.gridtype === "square") {
                // Ignore if edge already exist
                // Do this only for square grids for now
                let neighbor1 = this.point[num].neighbor[0];
                let neighbor2 = this.point[num].neighbor[1];
                let edge_num;
                let corners = this.point[neighbor2].surround;

                // If difference is 1 then its left and right else its top and bottom
                if (Math.abs(neighbor1 - neighbor2) === 1) {
                    edge_num = corners[0].toString() + "," + corners[3].toString();
                } else {
                    edge_num = corners[0].toString() + "," + corners[1].toString();
                }

                if (this.drawing_mode == 52) {
                    if (!this[this.mode.qa].lineE[num] && !this[this.mode.qa].lineE[edge_num]) { // Insert cross
                        this.record("lineE", num);
                        this[this.mode.qa].lineE[num] = 98;
                        this.record_replay("lineE", num);
                    }
                } else if (this.drawing_mode == 50) {
                    if (this[this.mode.qa].lineE[num] === 98) { // Remove Cross
                        this.record("lineE", num);
                        delete this[this.mode.qa].lineE[num];
                        this.record_replay("lineE", num);
                    }
                }
            } else {
                if (this.drawing_mode == 52) {
                    if (!this[this.mode.qa].lineE[num]) { // Insert cross
                        this.record("lineE", num);
                        this[this.mode.qa].lineE[num] = 98;
                        this.record_replay("lineE", num);
                    }
                } else if (this.drawing_mode == 50) {
                    if (this[this.mode.qa].lineE[num] === 98) { // Remove Cross
                        this.record("lineE", num);
                        delete this[this.mode.qa].lineE[num];
                        this.record_replay("lineE", num);
                    }
                }
            }
            this.redraw();
        }
    }

    re_combi_edgex_up(num) {
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_yajilin(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
        this.redraw();
    }

    re_combi_yajilin_move(num) {
        if (this.drawing_mode != -1 && this.point[num].type === 0) {
            if (this.drawing_mode === 5 && num != this.last) {
                if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [8, "ox_B", 1];
                    this.record_replay("symbol", num);
                }
            } else if (this.drawing_mode === 6 && num != this.last) {
                if (this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
            } else {
                let line_style = this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][1];
                var array;
                if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                    array = "line";
                    var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                    this.re_line(array, key, line_style);
                    this.loop_counter = true; // to ignore cross feature when loop is drawn on mobile (to avoid accidental crosses)
                }
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_yajilin_up(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
                this.set_surface(num, 1, undefined);
            } else if (this[this.mode.qa].surface[num] === 1) {
                this.remove_surface(num);
                this.set_value("symbol", num, [8, "ox_B", 1]);
            } else {
                this.remove_value("symbol", num);
            }
        } else if (!this.loop_counter &&
            (this.point[num].type === 2 || this.point[num].type === 3 || this.point[num].type === 4)) {
            if (!this[this.mode.qa].line[num]) { // Insert cross
                this.set_value("line", num, 98);
            } else if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                this.remove_value("line", num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.loop_counter = false;
        this.redraw();
    }

    re_combi_yajilin_up_reduced(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
                this.set_surface(num, 1, undefined);
            } else if (this[this.mode.qa].surface[num] === 1) {
                this.remove_surface(num);
            } else {
                this.remove_value("symbol", num);
                this.set_surface(num, 1, undefined);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_yajilin_downright(num) {
        if (this.point[num].type === 0) {
            if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
                this.set_value("symbol", num, [8, "ox_B", 1]);
                this.drawing_mode = 5; // placing dots
            } else if (this[this.mode.qa].surface[num] === 1) {
                this.remove_surface(num);
                this.set_value("symbol", num, [8, "ox_B", 1]);
                this.drawing_mode = 5; // placing dots
            } else {
                this.remove_value("symbol", num);
                this.drawing_mode = 6; // removing dots
            }
        } else if (this.point[num].type === 2 || this.point[num].type === 3 || this.point[num].type === 4) {
            if (!this[this.mode.qa].line[num]) { // Insert cross
                this.set_value("line", num, 98);
            } else if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                this.remove_value("line", num);
            }
        }
        this.last = num;
    }

    re_combi_rassisillai(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
        this.redraw();
    }

    re_combi_rassisillai_move(num) {
        if (this.drawing_mode != -1 && this.point[num].type === 0) {
            if (this.drawing_mode === 5 && num != this.last) {
                if (!this[this.mode.qa].surface[num]) {
                    this.set_surface(num, 7, undefined);
                }
            } else if (this.drawing_mode === 6 && num != this.last) {
                if (this[this.mode.qa].surface[num]) {
                    this.remove_surface(num);
                }
            } else {
                let line_style = this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][1];
                var array;
                if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                    array = "line";
                    var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                    this.re_line(array, key, line_style);
                }
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_rassisillai_up(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
                this.set_value("symbol", num, [1, "ox_G", 1]);
            } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 1) {
                this.remove_value("symbol", num);
                this.set_surface(num, 7, undefined);
            } else {
                this.remove_surface(num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_rassisillai_up_reduced(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
                this.set_value("symbol", num, [1, "ox_G", 1]);
            } else if (this[this.mode.qa].surface[num] === 7) {
                this.remove_surface(num);
                this.set_value("symbol", num, [1, "ox_G", 1]);
            } else {
                this.remove_value("symbol", num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_rassisillai_downright(num) {
        if (this.point[num].type === 0) {
            if (!this[this.mode.qa].surface[num] && !this[this.mode.qa].symbol[num]) {
                this.set_surface(num, 7, undefined);
                this.drawing_mode = 5; // placing shaded yellow
            } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 1) {
                this.remove_value("symbol", num);
                this.set_surface(num, 7, undefined);
                this.drawing_mode = 5; // placing shaded yellow
            } else {
                this.remove_surface(num);
                this.drawing_mode = 6; // removing shaded yellow
            }
        }
        this.last = num;
    }

    re_combi_akari(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
        this.redraw();
    }

    re_combi_akari_move(num) {
        if (this.drawing_mode != -1 && this.point[num].type === 0) {
            if (this.drawing_mode === 5 && num != this.last) {
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [8, "ox_B", 1];
                    this.record_replay("symbol", num);
                }
            } else if (this.drawing_mode === 6 && num != this.last) {
                if (this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
            } else {
                var line_style = 12;
                var array;
                if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                    array = "line";
                    var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                    this.re_line(array, key, line_style);
                    this.loop_counter = true; // to ignore cross feature when loop is drawn on mobile (to avoid accidental crosses)
                }
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_akari_up(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [3, "sun_moon", 2];
                this.record_replay("symbol", num);
            } else if (this[this.mode.qa].symbol[num][0] === 3) { // bulb is present then delete and place a dot
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [8, "ox_B", 1];
                this.record_replay("symbol", num);
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
        } else if (!this.loop_counter &&
            (this.point[num].type === 2 || this.point[num].type === 3 || this.point[num].type === 4)) {
            if (!this[this.mode.qa].line[num]) { // Insert cross
                this.record('line', num);
                this[this.mode.qa].line[num] = 98;
                this.record_replay('line', num);
            } else if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                this.record('line', num);
                delete this[this.mode.qa].line[num];
                this.record_replay('line', num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.loop_counter = false;
        this.redraw();
    }

    re_combi_akari_up_reduced(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [3, "sun_moon", 2];
                this.record_replay("symbol", num);
            } else if (this[this.mode.qa].symbol[num][0] === 3) { // bulb is present then delete and place a dot
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [3, "sun_moon", 2];
                this.record_replay("symbol", num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_akari_downright(num) {
        if (this.point[num].type === 0) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [8, "ox_B", 1];
                this.record_replay("symbol", num);
                this.drawing_mode = 5; // placing dots
            } else if (this[this.mode.qa].symbol[num][0] === 3) { // bulb is present then delete and place a dot
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [8, "ox_B", 1];
                this.record_replay("symbol", num);
                this.drawing_mode = 5; // placing dots
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 6; // removing dots
            }
        } else if (this.point[num].type === 2 || this.point[num].type === 3 || this.point[num].type === 4) {
            if (!this[this.mode.qa].line[num]) { // Insert cross
                this.record('line', num);
                this[this.mode.qa].line[num] = 98;
                this.record_replay('line', num);
            } else if (this[this.mode.qa].line[num] === 98) { // Remove Cross
                this.record('line', num);
                delete this[this.mode.qa].line[num];
                this.record_replay('line', num);
            }
        }
        this.last = num;
    }

    re_combi_hashi(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
    }

    re_combi_hashi_move(num) {
        if (this.drawing_mode != -1 && this.point[num].type === 0) {
            var line_style;
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "line";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                if (!this[this.mode.qa][array][key]) {
                    line_style = 3;
                } else if (this[this.mode.qa][array][key] === 3 || this[this.mode.qa][array][key] === 30) {
                    line_style = 30;
                } else {
                    line_style = 3;
                }
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_hashi_up(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [4, "ox_G", 2];
                this.record_replay("symbol", num);
            } else if (this[this.mode.qa].symbol[num][0] === 4) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_edgesub(num) {
        if (this.point[num].type === 0) {
            this.drawing_mode = 100;
            this.drawing_move = 0;
            this.last = num;
        } else if (this.point[num].type === 1) {
            this.drawing_mode = 100;
            this.drawing_move = 1;
            this.last = num;
        }
        this.redraw();
    }

    re_combi_edgesub_move(num) {
        if (this.drawing_mode != -1 && this.drawing_move === 0 && this.point[num].type === 0) {
            var line_style = 40;
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "line";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        } else if (this.drawing_mode != -1 && this.drawing_move === 1 && this.point[num].type === 1) {
            var line_style = 3;
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "lineE";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_battleship(x, y, num) {
        if ((this.mode.qa === "pu_q") ||
            (this.mode.qa === "pu_a" &&
                (!this["pu_q"].symbol[num] ||
                    (this["pu_q"].symbol[num] &&
                        !this["pu_q"].symbol[num][1].includes("battleship"))))) {
            if (this.point[num].type === 0) {
                this.last = num;
                this.lastx = x;
                this.lasty = y;
                if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 8) {
                    this.drawing_mode = 3;
                } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 7) {
                    this.drawing_mode = 2;
                } else {
                    this.drawing_mode = 1;
                }
            }
        }
    }

    re_combi_battleship_downright(num) {
        if ((this.mode.qa === "pu_q") ||
            (this.mode.qa === "pu_a" &&
                (!this["pu_q"].symbol[num] ||
                    (this["pu_q"].symbol[num] &&
                        !this["pu_q"].symbol[num][1].includes("battleship"))))) {
            if (this.point[num].type === 0) {
                this.last = num;
                if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 7) {
                    this.drawing_mode = 5;
                } else {
                    this.drawing_mode = 4;
                }
            }
        }
    }

    re_combi_battleship_move(x, y, num) {
        if ((this.mode.qa === "pu_q") ||
            (this.mode.qa === "pu_a" &&
                (!this["pu_q"].symbol[num] ||
                    (this["pu_q"].symbol[num] &&
                        !this["pu_q"].symbol[num][1].includes("battleship"))))) {
            if (this.drawing_mode === 5) {
                if (this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                    this.redraw();
                }
                this.last = -1;
            } else if (this.drawing_mode === 4) {
                if (!this[this.mode.qa].symbol[num] || this[this.mode.qa].symbol[num][0] !== 7) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [7, "battleship_B", 2];
                    this.record_replay("symbol", num);
                    this.redraw();
                }
                this.last = -1;
            } else if (this.drawing_mode === 3) {
                if (!this[this.mode.qa].symbol[num] || this[this.mode.qa].symbol[num][0] !== 8) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [8, "battleship_B", 2];
                    this.record_replay("symbol", num);
                    this.redraw();
                }
                this.last = -1;
            } else if (this.drawing_mode === 2) {
                if (!this[this.mode.qa].symbol[num] || this[this.mode.qa].symbol[num][0] !== 7) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [7, "battleship_B", 2];
                    this.record_replay("symbol", num);
                    this.redraw();
                }
                this.last = -1;
            } else if (this.drawing_mode === 1) {
                if ((x - this.lastx) ** 2 + (y - this.lasty) ** 2 < (0.3 * this.size) ** 2) {
                    return;
                }
                var battleshipdirection = this.direction_battleship4(x, y, this.lastx, this.lasty);
                // battleshipdirection = 1 (left pointing), 0 (up pointing), 3 (right pointing), 2 (down pointing)
                var a = [6, 5, 4, 3];
                if (!this[this.mode.qa].symbol[this.last] || this[this.mode.qa].symbol[this.last][0] !== a[battleshipdirection]) {
                    this.record("symbol", this.last);
                    this[this.mode.qa].symbol[this.last] = [a[battleshipdirection], "battleship_B", 2];
                    this.record_replay("symbol", this.last);
                    this.redraw();
                }
                this.drawing_mode = -1;
                this.last = -1;
            }
        }
    }

    re_combi_battleship_up(x, y, num) {
        if ((this.mode.qa === "pu_q") ||
            (this.mode.qa === "pu_a" &&
                (!this["pu_q"].symbol[num] ||
                    (this["pu_q"].symbol[num] &&
                        !this["pu_q"].symbol[num][1].includes("battleship"))))) {
            if (this.drawing_mode === 1) {
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[this.last] = [2, "battleship_B", 2];
                    this.record_replay("symbol", num);
                } else if (this[this.mode.qa].symbol[num][0] === 2) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[this.last] = [1, "battleship_B", 2];
                    this.record_replay("symbol", num);
                } else if (this[this.mode.qa].symbol[num][0] === 1) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[this.last] = [8, "battleship_B", 2];
                    this.record_replay("symbol", num);
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
            } else if (this.drawing_mode == 5 && (this.last === num)) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            } else if (this.drawing_mode == 4 && (this.last === num)) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[this.last] = [7, "battleship_B", 2];
                this.record_replay("symbol", num);
            } else if (this.drawing_mode == 3 && (this.last === num)) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[this.last] = [7, "battleship_B", 2];
                this.record_replay("symbol", num);
            } else if (this.drawing_mode == 2 && (this.last === num)) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
            this.redraw();
        }
        this.drawing_mode = -1; // always exit drawing mode
        this.last = -1;
    }

    get_neighbors(num, options = 'all') {
        let neighbors;
        let neighbors2;
        let col_num = (num % (this.nx0));
        let row_num = parseInt(num / this.nx0);

        // if (options === 'edges') {
        //     neighbors2 = [(row_num - 1) * this.nx0 + 2 * this.nx0 * this.ny0 + col_num, // top middle
        //         row_num * this.nx0 + 2 * this.nx0 * this.ny0 + col_num, // bottom middle
        //         row_num * this.nx0 + 3 * this.nx0 * this.ny0 + col_num - 1, // left middle
        //         row_num * this.nx0 + 3 * this.nx0 * this.ny0 + col_num // right middle
        //     ]
        // } else {
        //     neighbors2 = [(row_num - 1) * this.nx0 + this.nx0 * this.ny0 + col_num - 1, // top left corner
        //         (row_num - 1) * this.nx0 + this.nx0 * this.ny0 + col_num, // top right corner
        //         row_num * this.nx0 + this.nx0 * this.ny0 + col_num - 1, // bottom left corner
        //         row_num * this.nx0 + this.nx0 * this.ny0 + col_num, // bottom right corner
        //         (row_num - 1) * this.nx0 + 2 * this.nx0 * this.ny0 + col_num, // top middle
        //         row_num * this.nx0 + 2 * this.nx0 * this.ny0 + col_num, // bottom middle
        //         row_num * this.nx0 + 3 * this.nx0 * this.ny0 + col_num - 1, // left middle
        //         row_num * this.nx0 + 3 * this.nx0 * this.ny0 + col_num // right middle
        //     ]
        // }

        //Improved and simplified version
        if (options === 'edges') {
            neighbors = this.point[num].neighbor;
        } else if (options === 'adjacent') {
            neighbors = this.point[num].adjacent;
        } else {
            if (this.gridtype === "cairo_pentagonal") {
                // neighbors = this.point[num].neighbor; // Currently eliminating some other cell markings so ignore for now
                neighbors = [];
            } else if (this.gridtype === "pyramid") {
                let offset;
                if (row_num % 2 === 0) { // even row
                    offset = 0;
                } else { // odd row
                    offset = 2;
                }
                neighbors2 = [row_num * this.nx0 + 3 * this.nx0 * this.ny0 + col_num - 1, // left middle
                    row_num * this.nx0 + 3 * this.nx0 * this.ny0 + col_num, // right middle,
                    4 * this.nx0 * this.ny0 + num * 2, // bottom left middle
                    4 * this.nx0 * this.ny0 + num * 2 + 1, // bottom right middle
                    4 * this.nx0 * this.ny0 + num * 2 - this.nx0 * 2 - 1 + offset, // top left middle
                    4 * this.nx0 * this.ny0 + num * 2 + 1 - this.nx0 * 2 - 1 + offset // top right middle
                ]
                neighbors = neighbors2.concat(this.point[num].surround);
            } else if (this.gridtype === "tetrakis_square") {
                // let tol = 0.01;
                // if (Math.abs(this.point[this.point[num].surround[0]].y - this.point[this.point[num].surround[2]].y) <= tol) {
                //     neighbors2 = [num + this.nx0 * 2,
                //         num + this.nx0 * 2 + 1,
                //     ];
                // }
                neighbors = this.point[num].surround.concat(this.point[num].neighbor);
            } else {
                neighbors = this.point[num].surround.concat(this.point[num].neighbor);
            }
        }
        return neighbors;
    }

    re_combi_star_reduced(num) {
        let star_type = 2;
        if (this.point[num].type === 0) {
            if (!this[this.mode.qa].symbol[num]) {
                if (this.undoredo_counter > 3) {
                    this.undoredo_counter = 1;
                } else {
                    this.undoredo_counter = this.undoredo_counter + 1;
                }
                let neighbors = this.get_neighbors(num);
                for (let i = 0; i < neighbors.length; i++) {
                    if (this[this.mode.qa].symbol[neighbors[i]]) {
                        this.record("symbol", neighbors[i], this.undoredo_counter);
                        delete this[this.mode.qa].symbol[neighbors[i]];
                        this.record_replay("symbol", neighbors[i], this.undoredo_counter);
                    }
                }
                this.record("symbol", num, this.undoredo_counter);
                this[this.mode.qa].symbol[num] = [star_type, "star", 2];
                this.record_replay("symbol", num, this.undoredo_counter);
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 2;
            }
            this.redraw();
        }
    }

    re_combi_star(num) {
        let star_type = 2;
        switch (this.point[num].type) {
            case 0:
                if (!this[this.mode.qa].symbol[num]) {
                    if (this.undoredo_counter > 3) {
                        this.undoredo_counter = 1;
                    } else {
                        this.undoredo_counter = this.undoredo_counter + 1;
                    }
                    // Disabling dots clean up for ipad/mobile until better solution is figured
                    // let neighbors = this.get_neighbors(num);
                    // for (let i = 0; i < neighbors.length; i++) {
                    //     if (this[this.mode.qa].symbol[neighbors[i]]) {
                    //         this.record("symbol", neighbors[i], this.undoredo_counter);
                    //         delete this[this.mode.qa].symbol[neighbors[i]];
                    //     }
                    // }
                    this.record("symbol", num, this.undoredo_counter);
                    this[this.mode.qa].symbol[num] = [star_type, "star", 2];
                    this.record_replay("symbol", num, this.undoredo_counter);
                } else if (this[this.mode.qa].symbol[num][0] === star_type) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [0, "star", 2];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 1;
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 2;
                }
                this.redraw();
                break;
            case 1:
            case 2:
            case 3:
            case 4:
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [12, "circle_SS", 2];
                    this.record_replay("symbol", num);
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
                this.redraw();
                break;
        }
    }

    re_combi_star_downright(num) {
        switch (this.point[num].type) {
            case 0:
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [0, "star", 2];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 1;
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 2;
                }
                this.redraw();
                break;
            case 1:
            case 2:
            case 3:
            case 4:
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [12, "circle_SS", 2];
                    this.record_replay("symbol", num);
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
                this.redraw();
                break;
        }
    }

    re_combi_star_move(num) {
        if (this.point[num].type === 0) {
            if (this.drawing_mode === 1 &&
                (!this[this.mode.qa].symbol[num] || this[this.mode.qa].symbol[num][0] != 0)) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [0, "star", 2];
                this.record_replay("symbol", num);
            } else if (this.drawing_mode === 2 && this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
            this.redraw();
        }
    }

    re_combi_mines_reduced(num) {
        if (this.point[num].type === 0) {
            if (!this[this.mode.qa].symbol[num]) {
                if (this.undoredo_counter > 3) {
                    this.undoredo_counter = 1;
                } else {
                    this.undoredo_counter = this.undoredo_counter + 1;
                }
                let neighbors = this.get_neighbors(num);
                for (let i = 0; i < neighbors.length; i++) {
                    if (this[this.mode.qa].symbol[neighbors[i]]) {
                        this.record("symbol", neighbors[i], this.undoredo_counter);
                        delete this[this.mode.qa].symbol[neighbors[i]];
                        this.record_replay("symbol", neighbors[i], this.undoredo_counter);
                    }
                }
                this.record("symbol", num, this.undoredo_counter);
                this[this.mode.qa].symbol[num] = [4, "sun_moon", 2];
                this.record_replay("symbol", num, this.undoredo_counter);
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 2;
            }
            this.redraw();
        }
    }

    re_combi_mines(num) {
        switch (this.point[num].type) {
            case 0:
                if (!this[this.mode.qa].symbol[num]) {
                    if (this.undoredo_counter > 3) {
                        this.undoredo_counter = 1;
                    } else {
                        this.undoredo_counter = this.undoredo_counter + 1;
                    }
                    let neighbors = this.get_neighbors(num);
                    for (let i = 0; i < neighbors.length; i++) {
                        if (this[this.mode.qa].symbol[neighbors[i]]) {
                            this.record("symbol", neighbors[i], this.undoredo_counter);
                            delete this[this.mode.qa].symbol[neighbors[i]];
                            this.record_replay("symbol", neighbors[i], this.undoredo_counter);
                        }
                    }
                    this.record("symbol", num, this.undoredo_counter);
                    this[this.mode.qa].symbol[num] = [4, "sun_moon", 2];
                    this.record_replay("symbol", num, this.undoredo_counter);
                } else if (this[this.mode.qa].symbol[num][0] === 4) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [0, "star", 2];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 1;
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 2;
                }
                this.redraw();
                break;
            case 1:
            case 2:
            case 3:
            case 4:
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [12, "circle_SS", 2];
                    this.record_replay("symbol", num);
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
                this.redraw();
                break;
        }
    }

    re_combi_doublemines_reduced(num) {
        if (this.point[num].type === 0) {
            if (!this[this.mode.qa].symbol[num]) {
                if (this.undoredo_counter > 3) {
                    this.undoredo_counter = 1;
                } else {
                    this.undoredo_counter = this.undoredo_counter + 1;
                }
                let neighbors = this.get_neighbors(num);
                for (let i = 0; i < neighbors.length; i++) {
                    if (this[this.mode.qa].symbol[neighbors[i]]) {
                        this.record("symbol", neighbors[i], this.undoredo_counter);
                        delete this[this.mode.qa].symbol[neighbors[i]];
                        this.record_replay("symbol", neighbors[i], this.undoredo_counter);
                    }
                }
                this.record("symbol", num, this.undoredo_counter);
                this[this.mode.qa].symbol[num] = [4, "sun_moon", 2];
                this.record_replay("symbol", num, this.undoredo_counter);
            } else if (this[this.mode.qa].symbol[num][0] === 4) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [5, "sun_moon", 2];
                this.record_replay("symbol", num);
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
                this.drawing_mode = 2;
            }
            this.redraw();
        }
    }

    re_combi_doublemines(num) {
        switch (this.point[num].type) {
            case 0:
                if (!this[this.mode.qa].symbol[num]) {
                    if (this.undoredo_counter > 3) {
                        this.undoredo_counter = 1;
                    } else {
                        this.undoredo_counter = this.undoredo_counter + 1;
                    }
                    let neighbors = this.get_neighbors(num);
                    for (let i = 0; i < neighbors.length; i++) {
                        if (this[this.mode.qa].symbol[neighbors[i]]) {
                            this.record("symbol", neighbors[i], this.undoredo_counter);
                            delete this[this.mode.qa].symbol[neighbors[i]];
                            this.record_replay("symbol", neighbors[i], this.undoredo_counter);
                        }
                    }
                    this.record("symbol", num, this.undoredo_counter);
                    this[this.mode.qa].symbol[num] = [4, "sun_moon", 2];
                    this.record_replay("symbol", num, this.undoredo_counter);
                } else if (this[this.mode.qa].symbol[num][0] === 4) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [5, "sun_moon", 2];
                    this.record_replay("symbol", num);
                } else if (this[this.mode.qa].symbol[num][0] === 5) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [0, "star", 2];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 1;
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 2;
                }
                this.redraw();
                break;
            case 1:
            case 2:
            case 3:
            case 4:
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [12, "circle_SS", 2];
                    this.record_replay("symbol", num);
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
                this.redraw();
                break;
        }
    }

    re_combi_mines_downright(num) {
        switch (this.point[num].type) {
            case 0:
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [0, "star", 2];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 1;
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                    this.drawing_mode = 2;
                }
                this.redraw();
                break;
            case 1:
            case 2:
            case 3:
            case 4:
                if (!this[this.mode.qa].symbol[num]) {
                    this.record("symbol", num);
                    this[this.mode.qa].symbol[num] = [12, "circle_SS", 2];
                    this.record_replay("symbol", num);
                } else {
                    this.record("symbol", num);
                    delete this[this.mode.qa].symbol[num];
                    this.record_replay("symbol", num);
                }
                this.redraw();
                break;
        }
    }

    re_combi_mines_move(num) {
        if (this.point[num].type === 0) {
            if (this.drawing_mode === 1 &&
                (!this[this.mode.qa].symbol[num] || this[this.mode.qa].symbol[num][0] != 0)) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = [0, "star", 2];
                this.record_replay("symbol", num);
            } else if (this.drawing_mode === 2 && this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
            this.redraw();
        }
    }

    re_combi_tents(num) {
        this.drawing_mode = 100;
        this.first = num;
        this.last = num;
        this.redraw();
    }

    re_combi_tents_move(num) {
        if (this.drawing_mode != -1 && this.point[num].type === 0) {
            let line_style = this.mode[this.mode.qa][this.mode[this.mode.qa].edit_mode][1];
            var array;
            if (this.point[num].adjacent.indexOf(parseInt(this.last)) != -1) {
                array = "line";
                var key = (Math.min(num, this.last)).toString() + "," + (Math.max(num, this.last)).toString();
                this.re_line(array, key, line_style);
            }
            this.last = num;
            this.redraw();
        }
    }

    re_combi_tents_up(num) {
        let firstsymbol = [2, "tents", 2];
        let secondsymbol = [8, "ox_B", 2];

        // If its right click up event then reverse the order of symbols
        if (this.mouse_click_last === 2) {
            firstsymbol = [8, "ox_B", 2];
            secondsymbol = [2, "tents", 2];
        }

        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].symbol[num]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = firstsymbol;
                this.record_replay("symbol", num);
            } else if (this[this.mode.qa].symbol[num][0] === firstsymbol[0]) {
                this.record("symbol", num);
                this[this.mode.qa].symbol[num] = secondsymbol;
                this.record_replay("symbol", num);
            } else {
                this.record("symbol", num);
                delete this[this.mode.qa].symbol[num];
                this.record_replay("symbol", num);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_magnets(num) {
        if (!this[this.mode.qa].symbol[num] && this[this.mode.qa].surface[num] != 1) {
            this.set_value("symbol", num, [2, "math_G", 2]);
        } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 2) {
            this.set_value("symbol", num, [3, "math_G", 2]);
        } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 3) {
            this.remove_value("symbol", num);
            this.set_surface(num, 1, undefined);
        } else if (this[this.mode.qa].surface[num] && this[this.mode.qa].surface[num] == 1) {
            this.remove_surface(num);
        }
        this.redraw();
    }

    re_combi_magnets_downright(num) {
        if (!this[this.mode.qa].symbol[num] && this[this.mode.qa].surface[num] != 1) {
            this.set_surface(num, 1, undefined);
        } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 2) {
            this.remove_value("symbol", num);
        } else if (this[this.mode.qa].symbol[num] && this[this.mode.qa].symbol[num][0] === 3) {
            this.set_value("symbol", num, [2, "math_G", 2]);
        } else if (this[this.mode.qa].surface[num] && this[this.mode.qa].surface[num] == 1) {
            this.remove_surface(num);
            this.set_value("symbol", num, [3, "math_G", 2]);
        }
        this.redraw();
    }

    re_combi_arrowS_up(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (this[this.mode.qa].symbol[this.last] && this[this.mode.qa].symbol[this.last][1] === "arrow_S") {
                this.record("symbol", this.last);
                delete this[this.mode.qa].symbol[this.last];
                this.record_replay("symbol", this.last);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_arrowS(x, y, num) {
        if (this.point[num].type === 0) {
            this.first = num;
            this.last = num;
            this.lastx = x;
            this.lasty = y;
            this.drawing_mode = 1;
        }
    }

    re_combi_arrowS_move(x, y, num) {
        if (this.drawing_mode === 1) {
            var arrowdirection;
            if ((x - this.lastx) ** 2 + (y - this.lasty) ** 2 > (0.3 * this.size) ** 2) {
                arrowdirection = this.direction_arrow8(x, y, this.lastx, this.lasty);
            } else {
                return;
            }
            var a = [3, 1, 5, 7, 2, 4, 8, 6];
            this.record("symbol", this.last);
            this[this.mode.qa].symbol[this.last] = [a[arrowdirection], "arrow_S", 2];
            this.record_replay("symbol", this.last);
            this.drawing_mode = -1;
            this.last = -1;
            this.redraw();
        }
    }

    re_combi_numfl_up(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].number[this.last] || this[this.mode.qa].number[this.last][0] != "5") {
                this.record("number", this.last);
                this[this.mode.qa].number[this.last] = ["5", 2, "1"];
                this.record_replay("number", this.last);
            } else {
                this.record("number", this.last);
                delete this[this.mode.qa].number[this.last];
                this.record_replay("number", this.last);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_numfl(x, y, num) {
        if (this.point[num].type === 0) {
            this.first = num;
            this.last = num;
            this.lastx = x;
            this.lasty = y;
            this.drawing_mode = 1;
        }
    }

    re_combi_numfl_move(x, y, num) {
        if (this.drawing_mode === 1) {
            var arrowdirection;
            if ((x - this.lastx) ** 2 + (y - this.lasty) ** 2 > (0.3 * this.size) ** 2) {
                arrowdirection = this.direction_num8(x, y, this.lastx, this.lasty);
            } else {
                return;
            }
            var a = ["4", "1", "2", "3", "6", "9", "8", "7"];
            this.record("number", this.last);
            this[this.mode.qa].number[this.last] = [a[arrowdirection], 2, "1"];
            this.record_replay("number", this.last);
            this.drawing_mode = -1;
            this.last = -1;
            this.redraw();
        }
    }

    re_combi_alfl_up(num) {
        if (this.point[num].type === 0 && this.last === num && this.first === num) {
            if (!this[this.mode.qa].number[this.last] || this[this.mode.qa].number[this.last][0] != "E") {
                this.record("number", this.last);
                this[this.mode.qa].number[this.last] = ["E", 2, "1"];
                this.record_replay("number", this.last);
            } else {
                this.record("number", this.last);
                delete this[this.mode.qa].number[this.last];
                this.record_replay("number", this.last);
            }
        }
        this.drawing_mode = -1;
        this.first = -1;
        this.last = -1;
        this.redraw();
    }

    re_combi_alfl(x, y, num) {
        if (this.point[num].type === 0) {
            this.first = num;
            this.last = num;
            this.lastx = x;
            this.lasty = y;
            this.drawing_mode = 1;
        }
    }

    re_combi_alfl_move(x, y, num) {
        if (this.drawing_mode === 1) {
            var arrowdirection;
            if ((x - this.lastx) ** 2 + (y - this.lasty) ** 2 > (0.3 * this.size) ** 2) {
                arrowdirection = this.direction_num8(x, y, this.lastx, this.lasty);
            } else {
                return;
            }
            var a = ["D", "A", "B", "C", "F", "-", "H", "G"];
            this.record("number", this.last);
            this[this.mode.qa].number[this.last] = [a[arrowdirection], 2, "1"];
            this.record_replay("number", this.last);
            this.drawing_mode = -1;
            this.last = -1;
            this.redraw();
        }
    }

    direction_num8(x, y, x0, y0) {
        var angle = Math.atan2(y - y0, x - x0) * 360 / 2 / Math.PI;
        var a;
        if (angle < -157.5 || angle > 157.5) {
            a = 0;
        } else if (angle > -157.5 && angle < -112.5) {
            a = 1;
        } else if (angle > -112.5 && angle < -67.5) {
            a = 2;
        } else if (angle > -67.5 && angle < -22.5) {
            a = 3;
        } else if (angle > -22.5 && angle < 22.5) {
            a = 4;
        } else if (angle > 22.5 && angle < 67.5) {
            a = 5;
        } else if (angle > 67.5 && angle < 112.5) {
            a = 6;
        } else if (angle > 112.5 && angle < 157.5) {
            a = 7;
        }
        return a;
    }

    /////////////////////////////////
    //   draw
    /////////////////////////////////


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

    direction_arrow4(x, y, x0, y0) {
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
        if (angle >= -180 && angle < -90) {
            a = 1;
        } else if (angle >= -90 && angle < 0) {
            a = 4;
        } else if (angle >= 0 && angle < 90) {
            a = 3;
        } else if (angle >= 90 && angle <= 180) {
            a = 2;
        }
        return a;
    }

    direction_battleship4(x, y, x0, y0) {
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
        if ((angle >= -225 && angle < -135) || (angle >= 135 && angle < 225)) {
            a = 1;
        } else if ((angle >= -135 && angle < -45) || (angle >= 225 && angle < 315)) {
            a = 0;
        } else if ((angle >= -45 && angle < 45) || (angle >= 315 && angle < 405)) {
            a = 3;
        } else if (angle >= 45 && angle <= 135) {
            a = 2;
        }
        return a;
    }

    direction_loop4(x, y, x0, y0) {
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
        if ((angle >= -225 && angle < -135) || (angle >= 135 && angle < 225)) {
            a = 2;
        } else if ((angle >= -135 && angle < -45) || (angle >= 225 && angle < 315)) {
            a = 0;
        } else if ((angle >= -45 && angle < 45) || (angle >= 315 && angle < 405)) {
            a = 3;
        } else if (angle >= 45 && angle <= 135) {
            a = 1;
        }
        return a;
    }

    ////////////////draw/////////////////////

}
