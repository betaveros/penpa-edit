// Symbol ("Shape") glyphs.
//
// PORTED, not rewritten: the method bodies below are lifted from Penpa+
// (docs/js/class_square.js, MIT, (c) Opt-Pan and Swaroop Guggilam) by
// tools/port_glyphs.py with only mechanical renames, so that every shape
// renders exactly as it does in Penpa. Regenerate rather than hand-edit.

import { Color, text, arrow } from './style.js';

export class Glyphs {
  /** @param view {size, theta, reflect, version} @param style Styles */
  constructor(view, style) {
    this.size = view.size; this.theta = view.theta; this.reflect = view.reflect;
    this.version = view.version; this.style = style;
  }
  version_ge(a, b, c) {
    const v = this.version;
    return v[0] > a || (v[0] === a && (v[1] > b || (v[1] === b && v[2] >= c)));
  }
  version_lt(a, b, c) { return !this.version_ge(a, b, c); }
  rotate_theta(th, sign = 1) {
    th = th + sign * this.theta;
    if (this.reflect[0] === -1) th = (180 - th + 360) % 360;
    if (this.reflect[1] === -1) th = (360 - th + 360) % 360;
    return (th / 180) * Math.PI;
  }

    draw_polygon(ctx, x, y, r, n, th) {
        ctx.LineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - r * Math.cos(th * (Math.PI / 180)) * this.size, y - r * Math.sin(th * (Math.PI / 180)) * this.size);
        for (var i = 0; i < n - 1; i++) {
            th += 360 / n;
            ctx.lineTo(x - r * Math.cos(th * (Math.PI / 180)) * this.size, y - r * Math.sin(th * (Math.PI / 180)) * this.size);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    draw_rectbar(ctx, x, y, rx, ry, n, th) {
        ctx.LineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - rx * Math.cos(th * (Math.PI / 180)) * this.size, y - ry * Math.sin(th * (Math.PI / 180)) * this.size);
        for (var i = 0; i < n - 1; i++) {
            th += 360 / n;
            ctx.lineTo(x - rx * Math.cos(th * (Math.PI / 180)) * this.size, y - ry * Math.sin(th * (Math.PI / 180)) * this.size);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }


    draw(ctx, x, y, num, sym, ccolor) {
        switch (sym) {
            /* figure */
            case "circle_L":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.43);
                    this.draw_circle(ctx, x, y, 0.32);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.43);
                }
                break;
            case "circle_M":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.35);
                    this.draw_circle(ctx, x, y, 0.25);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.35);
                }
                break;
            case "circle_S":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.22);
                    this.draw_circle(ctx, x, y, 0.14);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.22);
                }
                break;
            case "circle_SS":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.13);
                    this.draw_circle(ctx, x, y, 0.07);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.13);
                }
                break;
            case "square_LL":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.5 * Math.sqrt(2), 4, 45);
                break;
            case "square_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4 * Math.sqrt(2), 4, 45);
                break;
            case "square_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.35 * Math.sqrt(2), 4, 45);
                break;
            case "square_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.22 * Math.sqrt(2), 4, 45);
                break;
            case "square_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.13 * Math.sqrt(2), 4, 45);
                break;
            case "triup_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y + 0.5 * 0.25 * this.size, 0.5, 3, 90);
                break;
            case "triup_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y + 0.4 * 0.25 * this.size, 0.4, 3, 90);
                break;
            case "triup_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y + 0.25 * 0.25 * this.size, 0.25, 3, 90);
                break;
            case "triup_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y + 0.16 * 0.25 * this.size, 0.16, 3, 90);
                break;
            case "tridown_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y - 0.5 * 0.25 * this.size, 0.5, 3, -90);
                break;
            case "tridown_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y - 0.4 * 0.25 * this.size, 0.4, 3, -90);
                break;
            case "tridown_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y - 0.25 * 0.25 * this.size, 0.25, 3, -90);
                break;
            case "tridown_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y - 0.16 * 0.25 * this.size, 0.16, 3, -90);
                break;
            case "triright_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x - 0.5 * 0.25 * this.size, y, 0.5, 3, 180);
                break;
            case "triright_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x - 0.4 * 0.25 * this.size, y, 0.4, 3, 180);
                break;
            case "triright_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x - 0.25 * 0.25 * this.size, y, 0.25, 3, 180);
                break;
            case "triright_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x - 0.16 * 0.25 * this.size, y, 0.16, 3, 180);
                break;
            case "trileft_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x + 0.5 * 0.25 * this.size, y, 0.5, 3, 0);
                break;
            case "trileft_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x + 0.4 * 0.25 * this.size, y, 0.4, 3, 0);
                break;
            case "trileft_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x + 0.25 * 0.25 * this.size, y, 0.25, 3, 0);
                break;
            case "trileft_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x + 0.16 * 0.25 * this.size, y, 0.16, 3, 0);
                break;
            case "diamond_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.43, 4, 0);
                break;
            case "diamond_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.35, 4, 0);
                break;
            case "diamond_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.22, 4, 0);
                break;
            case "diamond_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.13, 4, 0);
                break;
            case "hexpoint_LL":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.48, 6, 30);
                break;
            case "hexpoint_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 6, 30);
                break;
            case "hexpoint_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.3, 6, 30);
                break;
            case "hexpoint_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.2, 6, 30);
                break;
            case "hexpoint_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.13, 6, 30);
                break;
            case "hexflat_LL":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.48, 6, 0);
                break;
            case "hexflat_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 6, 0);
                break;
            case "hexflat_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.3, 6, 0);
                break;
            case "hexflat_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.2, 6, 0);
                break;
            case "hexflat_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.13, 6, 0);
                break;
            case "ox_B":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTWHITE;
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 2;
                this.draw_ox(ctx, num, x, y);
                break;
            case "ox_E":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTWHITE;
                ctx.strokeStyle = Color.GREEN;
                ctx.lineWidth = 2;
                this.draw_ox(ctx, num, x, y);
                break;
            case "ox_G":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTWHITE;
                ctx.strokeStyle = Color.GREY;
                ctx.lineWidth = 2;
                this.draw_ox(ctx, num, x, y);
                break;
            case "tri":
                this.draw_tri(ctx, num, x, y, ccolor);
                break;
            case "cross":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 3;
                this.draw_cross(ctx, num, x, y);
                break;
            case "line":
                this.draw_linesym(ctx, num, x, y, ccolor);
                break;
            case "frameline":
                this.draw_framelinesym(ctx, num, x, y, ccolor);
                break;
            case "bars_B":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_bars(ctx, num, x, y);
                break;
            case "bars_G":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = ccolor || Color.GREY_LIGHT;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_bars(ctx, num, x, y);
                break;
            case "bars_W":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.WHITE;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_bars(ctx, num, x, y);
                break;
            //number
            case "inequality":
                this.style.circle(ctx, 10, ccolor);
                this.draw_inequality(ctx, num, x, y);
                break;
            case "math":
                this.style.font(ctx, 0.8 * this.size.toString(10), 1, ccolor);
                this.draw_math(ctx, num, x, y + 0.05 * this.size);
                break;
            case "math_G":
                this.style.font(ctx, 0.8 * this.size.toString(10), 2);
                this.draw_math(ctx, num, x, y + 0.05 * this.size);
                break;
            case "degital":
                this.style.circle(ctx, 2, ccolor);
                this.draw_degital(ctx, num, x, y);
                break;
            case "degital_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_degital(ctx, num, x, y);
                break;
            case "degital_E":
                this.style.circle(ctx, 12);
                this.draw_degital(ctx, num, x, y);
                break;
            case "degital_G":
                this.style.circle(ctx, 3);
                this.draw_degital(ctx, num, x, y);
                break;
            case "degital_f":
                this.draw_degital_f(ctx, num, x, y, ccolor);
                break;
            case "dice":
                this.style.circle(ctx, 2, ccolor);
                this.draw_dice(ctx, num, x, y);
                break;
            case "pills":
                this.style.circle(ctx, 3);
                this.draw_pills(ctx, num, x, y, ccolor);
                break;

            /* arrow */
            case "arrow_B_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_G":
                this.style.circle(ctx, 3);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_W":
                this.style.circle(ctx, 1);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_N_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_G":
                this.style.circle(ctx, 3);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_W":
                this.style.circle(ctx, 1);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_S":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowS(ctx, num, x, y);
                break;
            case "arrow_GP":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowGP(ctx, num, x, y);
                break;
            case "arrow_GP_C":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowGP_C(ctx, num, x, y);
                break;
            case "arrow_Short":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowShort(ctx, num, x, y);
                break;
            case "arrow_tri_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowtri(ctx, num, x, y);
                break;
            case "arrow_tri_G":
                this.style.circle(ctx, 3);
                this.draw_arrowtri(ctx, num, x, y);
                break;
            case "arrow_tri_W":
                this.style.circle(ctx, 1);
                this.draw_arrowtri(ctx, num, x, y);
                break;
            case "arrow_cross":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowcross(ctx, num, x, y);
                break;
            case "arrow_eight":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arroweight(ctx, num, x, y);
                break;
            case "arrow_fourtip":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowfourtip(ctx, num, x, y);
                break;
            case "arrow_fouredge_B":
                this.style.circle(ctx, 2, ccolor);
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                this.draw_arrowfouredge(ctx, num, x, y);
                break;
            case "arrow_fouredge_G":
                this.style.circle(ctx, 2);
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.fillStyle = Color.GREY;
                this.draw_arrowfouredge(ctx, num, x, y);
                break;
            case "arrow_fouredge_E":
                this.style.circle(ctx, 2);
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.fillStyle = Color.GREEN_LIGHT;
                this.draw_arrowfouredge(ctx, num, x, y);
                break;

            /* special */
            case "kakuro":
                this.draw_kakuro(ctx, num, x, y, ccolor);
                break;
            case "compass":
                this.draw_compass(ctx, num, x, y, ccolor);
                break;
            case "star":
                this.draw_star(ctx, num, x, y, ccolor);
                break;
            case "tents":
                this.draw_tents(ctx, num, x, y, ccolor);
                break;
            case "battleship_B":
                var font_style_type = 1;
                this.style.circle(ctx, 2, ccolor);
                this.draw_battleship(ctx, num, x, y, font_style_type, ccolor);
                break;
            case "battleship_G":
                this.style.circle(ctx, 3);
                ctx.fillStyle = Color.GREY;
                font_style_type = 3;
                this.draw_battleship(ctx, num, x, y, font_style_type);
                break;
            case "battleship_W":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 2;
                this.draw_battleship(ctx, num, x, y);
                break;
            case "battleship_B+":
                this.style.circle(ctx, 2, ccolor);
                this.draw_battleshipplus(ctx, num, x, y);
                break;
            case "battleship_G+":
                this.style.circle(ctx, 3);
                ctx.fillStyle = Color.GREY;
                this.draw_battleshipplus(ctx, num, x, y);
                break;
            case "battleship_W+":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 2;
                this.draw_battleshipplus(ctx, num, x, y);
                break;
            case "angleloop":
                this.draw_angleloop(ctx, num, x, y, ccolor);
                break;
            case "firefly":
                this.draw_firefly(ctx, num, x, y, ccolor);
                break;
            case "sun_moon":
                this.draw_sun_moon(ctx, num, x, y, ccolor);
                break;
            case "sudokuetc":
                this.draw_sudokuetc(ctx, num, x, y, ccolor);
                break;
            case "sudokumore":
                this.draw_sudokumore(ctx, num, x, y, ccolor);
                break;
            case "polyomino":
                this.draw_polyomino(ctx, num, x, y, ccolor);
                break;
            case "polyhex":
                this.draw_polyhex(ctx, num, x, y, ccolor);
                break;
            case "pencils":
                this.draw_pencils(ctx, num, x, y, ccolor);
                break;
            case "slovak":
                this.draw_slovak(ctx, num, x, y, ccolor);
                break;
            case "arc":
                this.draw_arc(ctx, num, x, y, ccolor);
                break;
            case "darts":
                this.draw_darts(ctx, num, x, y, ccolor);
                break;
            case "spans":
                this.draw_spans(ctx, num, x, y, ccolor);
                break;
            case "neighbors":
                this.draw_neighbors(ctx, num, x, y, ccolor);
                break;
        }
    }

    draw_circle(ctx, x, y, r) {
        ctx.beginPath();
        ctx.arc(x, y, r * this.size, 0, Math.PI * 2, false);
        ctx.fill();
        ctx.stroke();
    }

    draw_x(ctx, x, y, r) {
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(45 * (Math.PI / 180)) * this.size, y + r * Math.sin(45 * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos(225 * (Math.PI / 180)) * this.size, y + r * Math.sin(225 * (Math.PI / 180)) * this.size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(135 * (Math.PI / 180)) * this.size, y + r * Math.sin(135 * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos(315 * (Math.PI / 180)) * this.size, y + r * Math.sin(315 * (Math.PI / 180)) * this.size);
        ctx.stroke();
    }

    draw_ast(ctx, x, y, r) {
        var th;
        th = 45 + this.theta % 180;
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(th * (Math.PI / 180)) * this.size, y + r * Math.sin(th * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos((th + 180) * (Math.PI / 180)) * this.size, y + r * Math.sin((th + 180) * (Math.PI / 180)) * this.size);
        ctx.stroke();
        th = 135 + this.theta % 180;
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(th * (Math.PI / 180)) * this.size, y + r * Math.sin(th * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos((th + 180) * (Math.PI / 180)) * this.size, y + r * Math.sin((th + 180) * (Math.PI / 180)) * this.size);
        ctx.stroke();
    }

    draw_slash(ctx, x, y, r) {
        var th;
        th = 45 + this.theta % 180;
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(th * (Math.PI / 180)) * this.size, y + r * Math.sin(th * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos((th + 180) * (Math.PI / 180)) * this.size, y + r * Math.sin((th + 180) * (Math.PI / 180)) * this.size);
        ctx.stroke();
    }

    draw_ox(ctx, num, x, y) {
        var r = 0.3;
        switch (num) {
            case 1:
                this.draw_circle(ctx, x, y, r);
                break;
            case 2:
                this.draw_polygon(ctx, x, y + 0.05 * this.size, 0.3, 3, 90);
                break;
            case 3:
                this.draw_polygon(ctx, x, y, 0.35, 4, 45);
                break;
            case 4:
                this.draw_x(ctx, x, y, r);
                break;
            case 5:
                r = 0.5;
                ctx.beginPath();
                ctx.moveTo(x + r * Math.cos(45 * (Math.PI / 180)) * this.size, y + r * Math.sin(45 * (Math.PI / 180)) * this.size);
                ctx.lineTo(x + r * Math.cos(225 * (Math.PI / 180)) * this.size, y + r * Math.sin(225 * (Math.PI / 180)) * this.size);
                ctx.stroke();
                break;
            case 6:
                r = 0.5;
                ctx.beginPath();
                ctx.moveTo(x + r * Math.cos(135 * (Math.PI / 180)) * this.size, y + r * Math.sin(135 * (Math.PI / 180)) * this.size);
                ctx.lineTo(x + r * Math.cos(315 * (Math.PI / 180)) * this.size, y + r * Math.sin(315 * (Math.PI / 180)) * this.size);
                ctx.stroke();
                break;
            case 7:
                this.draw_x(ctx, x, y, 0.5);
                break;
            case 8:
                r = 0.05;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = ctx.strokeStyle;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x, y, r);
                break;
            case 9:
                r = 0.3;
                this.draw_circle(ctx, x, y, r);
                this.draw_x(ctx, x, y, 0.45);
                break;
        }
    }

    draw_tri(ctx, num, x, y, ccolor) {
        var r = 0.5,
            th, th1, th2, th3;
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
                this.style.circle(ctx, 2, ccolor);
                ctx.beginPath();
                // This is to not break old puzzles which were constructed assuming this rendering bug. Check PR 120.
                if (this.version_ge(3, 0, 5)) {
                    th1 = this.rotate_theta(-90 * (num - 1) - 135);
                    th2 = this.rotate_theta(-90 * (num - 1) - 45);
                    th3 = this.rotate_theta(-90 * (num - 1) + 135);
                    ctx.moveTo(x + Math.sqrt(2) * r * this.size * Math.cos(th1), y + Math.sqrt(2) * r * this.size * Math.sin(th1));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th2), y + Math.sqrt(2) * r * this.size * Math.sin(th2));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th3), y + Math.sqrt(2) * r * this.size * Math.sin(th3));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th1), y + Math.sqrt(2) * r * this.size * Math.sin(th1));
                } else {
                    th = this.rotate_theta(-90 * (num - 1));
                    ctx.moveTo(x + Math.sqrt(2) * r * this.size * Math.cos(th - Math.PI * 0.75), y + Math.sqrt(2) * r * this.size * Math.sin(th - Math.PI * 0.75));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th - Math.PI * 0.25), y + Math.sqrt(2) * r * this.size * Math.sin(th - Math.PI * 0.25));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th + Math.PI * 0.75), y + Math.sqrt(2) * r * this.size * Math.sin(th + Math.PI * 0.75));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th - Math.PI * 0.75), y + Math.sqrt(2) * r * this.size * Math.sin(th - Math.PI * 0.75));
                }
                ctx.fill();
                break;
            case 5:
                this.style.circle(ctx, 2, ccolor);
                this.draw_polygon(ctx, x, y, r * Math.sqrt(2), 4, 45);
                break;
            case 6:
            case 7:
            case 8:
            case 9:
                this.style.circle(ctx, 3);
                ctx.fillStyle = Color.GREY;
                ctx.beginPath();
                // This is to not break old puzzles which were constructed assuming this rendering bug. Check PR 120.
                if (this.version_ge(3, 0, 5)) {
                    th1 = this.rotate_theta(-90 * (num - 1) - 135);
                    th2 = this.rotate_theta(-90 * (num - 1) - 45);
                    th3 = this.rotate_theta(-90 * (num - 1) + 135);
                    ctx.moveTo(x + Math.sqrt(2) * r * this.size * Math.cos(th1), y + Math.sqrt(2) * r * this.size * Math.sin(th1));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th2), y + Math.sqrt(2) * r * this.size * Math.sin(th2));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th3), y + Math.sqrt(2) * r * this.size * Math.sin(th3));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th1), y + Math.sqrt(2) * r * this.size * Math.sin(th1));
                } else {
                    th = this.rotate_theta(-90 * (num - 1));
                    ctx.moveTo(x + Math.sqrt(2) * r * this.size * Math.cos(th - Math.PI * 0.75), y + Math.sqrt(2) * r * this.size * Math.sin(th - Math.PI * 0.75));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th - Math.PI * 0.25), y + Math.sqrt(2) * r * this.size * Math.sin(th - Math.PI * 0.25));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th + Math.PI * 0.75), y + Math.sqrt(2) * r * this.size * Math.sin(th + Math.PI * 0.75));
                    ctx.lineTo(x + Math.sqrt(2) * r * this.size * Math.cos(th - Math.PI * 0.75), y + Math.sqrt(2) * r * this.size * Math.sin(th - Math.PI * 0.75));
                }
                ctx.fill();
                break;
            case 0:
                this.style.circle(ctx, 3);
                ctx.fillStyle = Color.GREY;
                this.draw_polygon(ctx, x, y, r * Math.sqrt(2), 4, 45);
                break;
        }
    }

    draw_cross(ctx, num, x, y) {
        for (var i = 0; i < 4; i++) {
            if (num[i] === 1) {
                var th = this.rotate_theta(i * 90 - 180);
                ctx.beginPath();
                ctx.moveTo(x + ctx.lineWidth * 0.3 * Math.cos(th), y + ctx.lineWidth * 0.3 * Math.sin(th));
                ctx.lineTo(x - 0.5 * this.size * Math.cos(th), y - 0.5 * this.size * Math.sin(th));
                ctx.stroke();
            }
        }
    }

    draw_linesym(ctx, num, x, y, ccolor) {
        var r = 0.32;
        ctx.setLineDash([]);
        ctx.lineCap = "round";
        ctx.fillStyle = Color.TRANSPARENTBLACK;
        ctx.strokeStyle = ccolor || Color.BLACK;
        ctx.lineWidth = 3;
        switch (num) {
            case 1:
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - 0 * this.size);
                ctx.lineTo(x + r * this.size, y + 0 * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 2:
                ctx.beginPath();
                ctx.moveTo(x - 0 * this.size, y - r * this.size);
                ctx.lineTo(x + 0 * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 3:
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 4:
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 5:
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - 0 * this.size);
                ctx.lineTo(x + r * this.size, y + 0 * this.size);
                ctx.closePath();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x - 0 * this.size, y - r * this.size);
                ctx.lineTo(x + 0 * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 6:
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 7:
                ctx.save();
                this.style.font(ctx, 0.8 * this.size.toString(10), 1, ctx.strokeStyle);
                ctx.font = 0.8 * this.size.toString(10) + "px Helvetica,Arial";
                ctx.textBaseline = "middle";
                ctx.textAlign = "center";
                ctx.translate(x, y);
                ctx.rotate(-Math.PI / 4);
                ctx.translate(-x, -y);
                ctx.fillText("＝", x, y + r / 10 * this.size);
                ctx.restore();
                break;
            case 8:
                ctx.save();
                this.style.font(ctx, 0.8 * this.size.toString(10), 1, ctx.strokeStyle);
                ctx.font = 0.8 * this.size.toString(10) + "px Helvetica,Arial";
                ctx.textBaseline = "middle";
                ctx.textAlign = "center";
                ctx.translate(x, y);
                ctx.rotate(Math.PI / 4);
                ctx.translate(-x, -y);
                ctx.fillText("＝", x, y + r / 10 * this.size);
                ctx.restore();
                break;
        }
    }

    draw_framelinesym(ctx, num, x, y, ccolor) {
        var r = 0.32;
        var r2 = 0.17;
        var d = 0.08;
        ctx.setLineDash([]);
        ctx.lineCap = "round";
        ctx.fillStyle = Color.TRANSPARENTBLACK;
        ctx.strokeStyle = Color.BLACK;
        ctx.lineWidth = 3;
        let flip = (this.reflect[0] !== this.reflect[1]) === ((this.theta % 180) === 0);
        switch (num) {
            case 1:
                this.style.line(ctx, 115, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 2:
                this.style.line(ctx, 15, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 3:
                this.style.line(ctx, 16, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 4:
                this.style.line(ctx, 110, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 5:
                this.style.line(ctx, 115, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 6:
                this.style.line(ctx, 15, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 7:
                this.style.line(ctx, 16, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 8:
                this.style.line(ctx, 110, ccolor)
                r = r / Math.sqrt(2);
                ctx.beginPath();
                if (flip && this.version_ge(3, 0, 5)) {
                    ctx.moveTo(x + r * this.size, y - r * this.size);
                    ctx.lineTo(x - r * this.size, y + r * this.size);
                } else {
                    ctx.moveTo(x - r * this.size, y - r * this.size);
                    ctx.lineTo(x + r * this.size, y + r * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 9:
                this.style.line(ctx, 16, ccolor)
                ctx.beginPath();
                if (flip) {
                    ctx.moveTo(x - (r2 + d) * this.size, y - (r2 - d) * this.size);
                    ctx.lineTo(x + (r2 - d) * this.size, y + (r2 + d) * this.size);
                    ctx.moveTo(x - (r2 - d) * this.size, y - (r2 + d) * this.size);
                    ctx.lineTo(x + (r2 + d) * this.size, y + (r2 - d) * this.size);
                } else {
                    ctx.moveTo(x + (r2 + d) * this.size, y - (r2 - d) * this.size);
                    ctx.lineTo(x - (r2 - d) * this.size, y + (r2 + d) * this.size);
                    ctx.moveTo(x + (r2 - d) * this.size, y - (r2 + d) * this.size);
                    ctx.lineTo(x - (r2 + d) * this.size, y + (r2 - d) * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
            case 0:
                this.style.line(ctx, 16, ccolor)
                ctx.beginPath();
                if (flip) {
                    ctx.moveTo(x + (r2 + d) * this.size, y - (r2 - d) * this.size);
                    ctx.lineTo(x - (r2 - d) * this.size, y + (r2 + d) * this.size);
                    ctx.moveTo(x + (r2 - d) * this.size, y - (r2 + d) * this.size);
                    ctx.lineTo(x - (r2 + d) * this.size, y + (r2 - d) * this.size);
                } else {
                    ctx.moveTo(x - (r2 + d) * this.size, y - (r2 - d) * this.size);
                    ctx.lineTo(x + (r2 - d) * this.size, y + (r2 + d) * this.size);
                    ctx.moveTo(x - (r2 - d) * this.size, y - (r2 + d) * this.size);
                    ctx.lineTo(x + (r2 + d) * this.size, y + (r2 - d) * this.size);
                }
                ctx.closePath();
                ctx.stroke();
                break;
        }
    }

    draw_bars(ctx, num, x, y) {
        switch (num) {
            case 1:
                this.draw_rectbar(ctx, x, y, 0.1, 0.5, 4, 45);
                break;
            case 2:
                this.draw_rectbar(ctx, x, y, 0.5, 0.1, 4, 45);
                break;
            case 3:
                this.draw_rectbar(ctx, x, y, 0.2, 0.5, 4, 45);
                break;
            case 4:
                this.draw_rectbar(ctx, x, y, 0.5, 0.2, 4, 45);
                break;
        }
    }

    draw_inequality(ctx, num, x, y) {
        var th;
        var len = 0.14;
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
                ctx.beginPath();
                th = this.rotate_theta((num - 1) * 90 + 45);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 90 + 180);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 90 + 315);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.fill();
                ctx.stroke();
                break;
            //for square
            case 5:
            case 6:
            case 7:
            case 8:
                len = 0.12;
                ctx.beginPath();
                th = this.rotate_theta((num - 1) * 90 + 80);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 90 + 180);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 90 + 280);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.stroke();
                break;
        }
    }

    draw_math(ctx, num, x, y) {
        switch (num) {
            case 1:
                ctx.font = 0.8 * this.size + "px sans-serif";
                text(ctx, "\u{221E}", x, y);
                break;
            case 2:
                ctx.font = 0.7 * this.size + "px Helvetica,Arial";
                text(ctx, "＋", x, y);
                break;
            case 3:
                ctx.font = 0.7 * this.size + "px Helvetica,Arial";
                text(ctx, "－", x, y);
                break;
            case 4:
                text(ctx, "×", x, y);
                break;
            case 5:
                ctx.font = 0.7 * this.size + "px Helvetica,Arial";
                text(ctx, "＊", x, y);
                break;
            case 6:
                text(ctx, "÷", x, y);
                break;
            case 7:
                ctx.font = 0.7 * this.size + "px Helvetica,Arial";
                text(ctx, "＝", x, y);
                break;
            case 8:
                text(ctx, "≠", x, y);
                break;
            case 9:
                text(ctx, "≦", x, y);
                break;
            case 0:
                text(ctx, "≧", x, y);
                break;

        }
    }

    draw_degital(ctx, num, x, y) {
        var w1, w2, w3, w4, z1, z2;
        z1 = 0.17;
        z2 = 0.015;
        w3 = 0.05;
        w4 = 0.05;
        for (var i = 0; i < 7; i++) {
            if (num[0] === 1) {
                w1 = z1;
                w2 = -2 * (z1 + z2);
                ctx.beginPath();
                arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size,
                    [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[1] === 1) {
                w1 = -(z1 + z2);
                w2 = -2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size,
                    [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[2] === 1) {
                w1 = z1 + z2;
                w2 = -2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size,
                    [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[3] === 1) {
                w1 = z1;
                w2 = 0;
                ctx.beginPath();
                arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size,
                    [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[4] === 1) {
                w1 = -(z1 + z2);
                w2 = 2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size,
                    [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[5] === 1) {
                w1 = z1 + z2;
                w2 = 2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size,
                    [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[6] === 1) {
                w1 = z1;
                w2 = 2 * (z1 + z2);
                ctx.beginPath();
                arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size,
                    [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
        }
    }

    draw_degital_f(ctx, num, x, y, ccolor) {
        this.style.circle(ctx, 3);
        var w1, w2, w3, w4, z1, z2;
        z1 = 0.17;
        z2 = 0.015;
        w3 = 0.05;
        w4 = 0.05;
        //frame
        w1 = z1;
        w2 = -2 * (z1 + z2);
        ctx.beginPath();
        arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size,
            [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = -(z1 + z2);
        w2 = -2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size,
            [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1 + z2;
        w2 = -2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size,
            [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1;
        w2 = 0;
        ctx.beginPath();
        arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size,
            [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = -(z1 + z2);
        w2 = 2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size,
            [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1 + z2;
        w2 = 2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size,
            [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1;
        w2 = 2 * (z1 + z2);
        ctx.beginPath();
        arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size,
            [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();

        //contents
        this.style.circle(ctx, 2, ccolor);
        this.draw_degital(ctx, num, x, y);
    }

    draw_dice(ctx, num, x, y) {
        for (var i = 0; i < 9; i++) {
            if (num[i] === 1) {
                this.draw_circle(ctx, x + (i % 3 - 1) * 0.25 * this.size, y + ((i / 3 | 0) - 1) * 0.25 * this.size, 0.09);
            }
        }
    }

    draw_pills(ctx, num, x, y, ccolor) {
        var r = 0.15;
        ctx.fillStyle = ccolor || Color.GREY;
        switch (num) {
            case 1:
                this.draw_circle(ctx, x, y, r);
                break;
            case 2:
                this.draw_circle(ctx, x - 0.22 * this.size, y - 0.22 * this.size, r);
                this.draw_circle(ctx, x + 0.22 * this.size, y + 0.22 * this.size, r);
                break;
            case 3:
                this.draw_circle(ctx, x - 0 * this.size, y - 0.23 * this.size, r);
                this.draw_circle(ctx, x + 0.23 * this.size, y + 0.2 * this.size, r);
                this.draw_circle(ctx, x - 0.23 * this.size, y + 0.2 * this.size, r);
                break;
            case 4:
                this.draw_circle(ctx, x - 0.22 * this.size, y - 0.22 * this.size, r);
                this.draw_circle(ctx, x + 0.22 * this.size, y + 0.22 * this.size, r);
                this.draw_circle(ctx, x - 0.22 * this.size, y + 0.22 * this.size, r);
                this.draw_circle(ctx, x + 0.22 * this.size, y - 0.22 * this.size, r);
                break;
            case 5:
                this.draw_circle(ctx, x, y, r);
                this.draw_circle(ctx, x - 0.24 * this.size, y - 0.24 * this.size, r);
                this.draw_circle(ctx, x + 0.24 * this.size, y + 0.24 * this.size, r);
                this.draw_circle(ctx, x - 0.24 * this.size, y + 0.24 * this.size, r);
                this.draw_circle(ctx, x + 0.24 * this.size, y - 0.24 * this.size, r);
                break;
        }
    }


    draw_arrowB(ctx, num, x, y) {
        var len1 = 0.38; //nemoto
        var len2 = 0.4; //tip
        var w1 = 0.2;
        var w2 = 0.4;
        var ri = -0.4;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowN(ctx, num, x, y) {
        var len1 = 0.38; //nemoto
        var len2 = 0.4; //tip
        var w1 = 0.03;
        var w2 = 0.13;
        var ri = -0.25;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowS(ctx, num, x, y) {
        var len1 = 0.3; //nemoto
        var len2 = 0.32; //tip
        var w1 = 0.02;
        var w2 = 0.12;
        var ri = -0.2;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowGP(ctx, num, x, y) {
        var len1 = 0.35; //nemoto
        var len2 = 0.35; //tip
        var w1 = 0.12;
        var w2 = 0.23;
        var w3 = 0.34;
        var r1 = -0.33;
        var r2 = -0.44;
        var r3 = -0.32;
        var th;
        if (num > 0 && num <= 8) {
            th = this.rotate_theta((num - 1) * 45 - 180);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                [0, w1 * this.size, r1 * this.size, w1 * this.size, r2 * this.size, w2 * this.size, r3 * this.size, w3 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowGP_C(ctx, num, x, y) {
        if (num > 0 && num <= 8) {
            this.draw_circle(ctx, x, y, 0.4);
            var th = this.rotate_theta((num - 1) * 45 - 180);
            this.draw_arrowGP(ctx, num, x + 0.6 * this.size * Math.cos(th), y + 0.6 * this.size * Math.sin(th));
        }
    }

    draw_arrowShort(ctx, num, x, y) {
        var len1 = 0.3; //nemoto
        var len2 = 0.3; //tip
        var w1 = 0.15;
        var w2 = 0.31;
        var ri = -0.33;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowtri(ctx, num, x, y) {
        var len1 = 0.25; //nemoto
        var len2 = 0.4; //tip
        var w1 = 0;
        var w2 = 0.35;
        var ri = 0;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri) {
        var th;
        if (num > 0 && num <= 8) {
            th = this.rotate_theta((num - 1) * 45 - 180);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowcross(ctx, num, x, y) {
        var w1 = 0.025;
        var w2 = 0.12;
        var len1 = 0.5 * w1; //nemoto
        var len2 = 0.45; //tip
        var len3 = 0.55; //tip 45 deg
        var ri = -0.18;
        var th;
        for (var i = 0; i < 4; i++) {
            if (num[i] === 1) {
                th = this.rotate_theta(i * 90 - 180);
                ctx.beginPath();
                arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                    [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                ctx.fill();
            }
        }
        for (var i = 4; i < 8; i++) {
            if (num[i] === 1) {
                th = this.rotate_theta(i * 90 - 135);
                ctx.beginPath();
                arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len3 * this.size * Math.cos(th), y + len3 * this.size * Math.sin(th),
                    [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                ctx.fill();
            }
        }
    }

    draw_arroweight(ctx, num, x, y) {
        var len1 = -0.2; //nemoto
        var len2 = 0.45; //tip
        var w1 = 0.025;
        var w2 = 0.10;
        var ri = -0.15;
        for (var i = 0; i < 8; i++) {
            if (num[i] === 1) {
                this.draw_arrow8(ctx, i + 1, x, y, len1, len2, w1, w2, ri);
            }
        }
    }

    draw_arrow8(ctx, num, x, y, len1, len2, w1, w2, ri) {
        var th;
        if (num === 2 || num === 4 || num === 6 || num === 8) {
            len1 *= 1.3;
            len2 *= 1.2;
        }
        if (num > 0 && num <= 8) {
            th = this.rotate_theta((num - 1) * 45 - 180);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowfourtip(ctx, num, x, y) {
        var len1 = 0.5; //nemoto
        var len2 = -0.25; //tip
        var w1 = 0.0;
        var w2 = 0.2;
        var ri = 0.0;
        for (var i = 0; i < 4; i++) {
            if (num[i] === 1) {
                this.draw_arrow4(ctx, i + 1, x, y, len1, len2, w1, w2, ri);
            }
        }
    }

    draw_arrow4(ctx, num, x, y, len1, len2, w1, w2, ri) {
        var th;
        if (num > 0 && num <= 4) {
            th = this.rotate_theta((num - 1) * 90);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowfouredge(ctx, num, x, y) {
        var len1 = 0.5; //nemoto
        var len2 = 0.5;
        var t1 = 0.0;
        var t2 = 0.5;
        var w1 = 0.02;
        var w2 = 0.07;
        var ri = 0.42;
        var th1a, th1b, th2;
        for (var i = 0; i < 4; i++) {
            if (num[i] === 1) {
                th1a = this.rotate_theta(225 + 90 * i);
                th1b = this.rotate_theta(315 + 90 * i);
                th2 = this.rotate_theta(90 * i);
                ctx.beginPath();
                // This is to not break old puzzles which were constructed assuming this rendering bug. Check PR 108.
                if (this.version_ge(3, 0, 5)) {
                    arrow(ctx, 
                        x + len1 * this.size * Math.cos(th1a) + 0.1 * this.size * Math.cos(th2),
                        y + len1 * this.size * Math.sin(th1a) + 0.1 * this.size * Math.sin(th2),
                        x + len2 * this.size * Math.cos(th1b) - 0.05 * this.size * Math.cos(th2),
                        y + len2 * this.size * Math.sin(th1b) - 0.05 * this.size * Math.sin(th2),
                        [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                } else {
                    arrow(ctx, 
                        x + len1 * this.size * Math.cos(th1a + Math.PI * t1) + 0.1 * this.size * Math.cos(th2),
                        y + len1 * this.size * Math.sin(th1a + Math.PI * t1) + 0.1 * this.size * Math.sin(th2),
                        x + len2 * this.size * Math.cos(th1a + Math.PI * t2) - 0.05 * this.size * Math.cos(th2),
                        y + len2 * this.size * Math.sin(th1a + Math.PI * t2) - 0.05 * this.size * Math.sin(th2),
                        [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                }
                ctx.fill();
                ctx.stroke();
            }
        }
        for (var i = 4; i < 8; i++) {
            if (num[i] === 1) {
                th1a = this.rotate_theta(225 + 90 * i);
                th1b = this.rotate_theta(315 + 90 * i);
                th2 = this.rotate_theta(90 * i);
                ctx.beginPath();
                // This is to not break old puzzles which were constructed assuming this rendering bug. Check PR 108.
                if (this.version_ge(3, 0, 5)) {
                    arrow(ctx, 
                        x + len2 * this.size * Math.cos(th1b) - 0.1 * this.size * Math.cos(th2),
                        y + len2 * this.size * Math.sin(th1b) - 0.1 * this.size * Math.sin(th2),
                        x + len1 * this.size * Math.cos(th1a) + 0.05 * this.size * Math.cos(th2),
                        y + len1 * this.size * Math.sin(th1a) + 0.05 * this.size * Math.sin(th2),
                        [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                } else {
                    arrow(ctx, 
                        x + len2 * this.size * Math.cos(th1a + Math.PI * t2) - 0.1 * this.size * Math.cos(th2),
                        y + len2 * this.size * Math.sin(th1a + Math.PI * t2) - 0.1 * this.size * Math.sin(th2),
                        x + len1 * this.size * Math.cos(th1a + Math.PI * t1) + 0.05 * this.size * Math.cos(th2),
                        y + len1 * this.size * Math.sin(th1a + Math.PI * t1) + 0.05 * this.size * Math.sin(th2),
                        [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                }
                ctx.fill();
                ctx.stroke();
            }
        }
    }

    draw_kakuro(ctx, num, x, y, ccolor) {
        var th = this.rotate_theta(45) * 180 / Math.PI;
        switch (num) {
            case 1:
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTWHITE;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * Math.sqrt(2), 4, th);
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.WHITE;
                ctx.lineWidth = 1;
                this.draw_slash(ctx, x, y, 0.5 * Math.sqrt(2));
                break;
            case 2:
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTWHITE;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * Math.sqrt(2), 4, th);
                break;
            case 3:
                ctx.fillStyle = Color.GREY_LIGHT;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * Math.sqrt(2), 4, th);
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_slash(ctx, x, y, 0.5 * Math.sqrt(2));
                break;
            case 4:
                ctx.fillStyle = Color.GREY_LIGHT;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * Math.sqrt(2), 4, th);
                break;
            case 5:
                ctx.fillStyle = Color.WHITE;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * Math.sqrt(2), 4, th);
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_slash(ctx, x, y, 0.5 * Math.sqrt(2));
                break;
            case 6:
                ctx.fillStyle = Color.WHITE;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * Math.sqrt(2), 4, th);
                break;
        }
    }


    draw_compass(ctx, num, x, y, ccolor) {
        switch (num) {
            case 1:
                var r = 0.5;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, r * Math.sqrt(2));
                break;
            case 2:
                var r = 0.33;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, r * Math.sqrt(2));
                break;
            case 3:
                var r = 0.5;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.WHITE;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, r * Math.sqrt(2));
                break;
        }
    }

    draw_tents(ctx, num, x, y, ccolor) {
        switch (num) {
            case 1:
                var r1;
                var r2;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                ctx.fillStyle = Color.WHITE;
                r1 = 0.1;
                r2 = 0.4;
                ctx.beginPath();
                ctx.moveTo(x - r1 * this.size, y);
                ctx.lineTo(x + r1 * this.size, y);
                ctx.lineTo(x + r1 * this.size, y + r2 * this.size);
                ctx.lineTo(x - r1 * this.size, y + r2 * this.size);
                ctx.lineTo(x - r1 * this.size, y);
                ctx.fill();
                ctx.stroke();
                r1 = 0.2;
                r2 = 0.4;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.fillStyle = ccolor || Color.GREY;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x - r1 * Math.cos(90 * (Math.PI / 180)) * this.size, y - (r1 * Math.sin(90 * (Math.PI / 180)) + 0) * this.size);
                ctx.lineTo(x - r2 * Math.cos(210 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(210 * (Math.PI / 180)) + 0) * this.size);
                ctx.lineTo(x - r2 * Math.cos(330 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(330 * (Math.PI / 180)) + 0) * this.size);
                //ctx.arc(x,y-0.1*this.size,0.3*this.size,0,2*Math.PI,false);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(x - r1 * Math.cos(90 * (Math.PI / 180)) * this.size, y - (r1 * Math.sin(90 * (Math.PI / 180)) + 0.2) * this.size);
                ctx.lineTo(x - r2 * Math.cos(210 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(210 * (Math.PI / 180)) + 0.2) * this.size);
                ctx.lineTo(x - r2 * Math.cos(330 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(330 * (Math.PI / 180)) + 0.2) * this.size);
                ctx.fill();
                break;
            case 2:
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.fillStyle = ccolor || Color.GREY_LIGHT;
                ctx.lineWidth = 1;
                r1 = 0.3;
                r2 = 0.4;
                ctx.beginPath();
                ctx.moveTo(x - r1 * Math.cos(90 * (Math.PI / 180)) * this.size, y - (r1 * Math.sin(90 * (Math.PI / 180)) - 0.1) * this.size);
                ctx.lineTo(x - r2 * Math.cos(210 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(210 * (Math.PI / 180)) - 0.1) * this.size);
                ctx.lineTo(x - r2 * Math.cos(330 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(330 * (Math.PI / 180)) - 0.1) * this.size);
                ctx.lineTo(x - r1 * Math.cos(90 * (Math.PI / 180)) * this.size, y - (r1 * Math.sin(90 * (Math.PI / 180)) - 0.1) * this.size);
                ctx.lineTo(x - r2 * Math.cos(210 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(210 * (Math.PI / 180)) - 0.1) * this.size);
                ctx.fill();
                ctx.stroke();
                break;
            case 3: //anglers
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(x - 0.35 * this.size, y);
                ctx.quadraticCurveTo(x - 0. * this.size, y + 0.37 * this.size, x + 0.3 * this.size, y - 0.2 * this.size);
                ctx.stroke();
                ctx.moveTo(x - 0.35 * this.size, y);
                ctx.quadraticCurveTo(x - 0. * this.size, y - 0.37 * this.size, x + 0.3 * this.size, y + 0.2 * this.size);
                ctx.stroke();
                break;
            case 4:
                this.style.font(ctx, 0.8 * this.size.toString(10), 1, ccolor);
                text(ctx, "～", x, y - 0.11 * this.size);
                text(ctx, "～", x, y + 0.09 * this.size);
                text(ctx, "～", x, y + 0.29 * this.size);
                break;
        }
    }

    draw_star(ctx, num, x, y, ccolor) {
        var r1 = 0.38;
        var r2 = 0.382 * r1;
        switch (num) {
            case 1:
                ctx.fillStyle = ccolor || Color.WHITE;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y + 0.03 * this.size, r1, r2, 5);
                break;
            case 2:
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y + 0.03 * this.size, r1, r2, 5);
                break;
            case 3:
                ctx.fillStyle = Color.GREY;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y + 0.03 * this.size, r1, r2, 5);
                break;
            case 4:
                ctx.fillStyle = ccolor || Color.WHITE;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y, r1, r2 * 0.9, 4);
                break;
            case 5:
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y, r1, r2 * 0.9, 4);
                break;
            case 6:
                ctx.fillStyle = Color.GREY;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y, r1, r2 * 0.9, 4);
                break;
            case 7:
                ctx.fillStyle = ccolor || Color.WHITE;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y, r2 * 0.9, r1, 4);
                break;
            case 8:
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y, r2 * 0.9, r1, 4);
                break;
            case 9:
                ctx.fillStyle = Color.GREY;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y, r2 * 0.9, r1, 4);
                break;
            case 0:
                var r = 0.4;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_x(ctx, x, y, r)
                break;
        }
    }

    draw_star0(ctx, x, y, r1, r2, n) {
        var th1 = 90;
        var th2 = th1 + 180 / n;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - r1 * Math.cos(th1 * (Math.PI / 180)) * this.size, y - (r1 * Math.sin(th1 * (Math.PI / 180)) - 0) * this.size);
        ctx.lineTo(x - r2 * Math.cos(th2 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(th2 * (Math.PI / 180)) - 0) * this.size);
        for (var i = 0; i < n; i++) {
            th1 += 360 / n;
            th2 += 360 / n;
            ctx.lineTo(x - r1 * Math.cos(th1 * (Math.PI / 180)) * this.size, y - (r1 * Math.sin(th1 * (Math.PI / 180)) - 0) * this.size);
            ctx.lineTo(x - r2 * Math.cos(th2 * (Math.PI / 180)) * this.size, y - (r2 * Math.sin(th2 * (Math.PI / 180)) - 0) * this.size);
        }
        ctx.fill();
        ctx.stroke();
    }

    draw_battleship(ctx, num, x, y, color_type = 1, ccolor) {
        var r = 0.4;
        var th;
        switch (num) {
            case 1:
                ctx.beginPath();
                ctx.arc(x, y, r * this.size, 0, Math.PI * 2, false);
                ctx.fill();
                ctx.stroke();
                break;
            case 2:
                th = this.rotate_theta(45) * 180 / Math.PI;
                this.draw_polygon(ctx, x, y, 0.36 * Math.sqrt(2), 4, th);
                break;
            case 3:
                this.draw_battleship_tip(ctx, x, y, 0);
                break;
            case 4:
                this.draw_battleship_tip(ctx, x, y, 90);
                break;
            case 5:
                this.draw_battleship_tip(ctx, x, y, 180);
                break;
            case 6:
                this.draw_battleship_tip(ctx, x, y, 270);
                break;
            case 7:
                this.style.font(ctx, 0.8 * this.size.toString(10), color_type, ccolor);
                text(ctx, "～", x, y - 0.11 * this.size);
                text(ctx, "～", x, y + 0.09 * this.size);
                text(ctx, "～", x, y + 0.29 * this.size);
                break;
            case 8:
                r = 0.05;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = ccolor || (color_type === 3 ? Color.GREY : Color.BLACK);
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x, y, r);
                break;
        }
    }

    draw_battleship_tip(ctx, x, y, th) {
        var r = 0.36;
        th = this.rotate_theta(th);
        ctx.beginPath();
        ctx.arc(x, y, r * this.size, Math.PI * 0.5 + th, Math.PI * 1.5 + th, false);
        ctx.moveTo(x + r * this.size * Math.sin(th), y - r * this.size * Math.cos(th));
        ctx.lineTo(x + r * Math.sqrt(2) * this.size * Math.sin(th + 45 / 180 * Math.PI), y - r * Math.sqrt(2) * this.size * Math.cos(th + 45 / 180 * Math.PI));
        ctx.lineTo(x + r * Math.sqrt(2) * this.size * Math.sin(th + 135 / 180 * Math.PI), y - r * Math.sqrt(2) * this.size * Math.cos(th + 135 / 180 * Math.PI));
        ctx.lineTo(x + r * this.size * Math.sin(th + Math.PI), y - r * this.size * Math.cos(th + Math.PI));
        ctx.fill();
        ctx.stroke();
    }

    draw_battleshipplus(ctx, num, x, y) {
        var r = 0.4;
        var th;
        switch (num) {
            case 1:
                this.draw_battleship_tipplus(ctx, x, y, 0);
                break;
            case 2:
                this.draw_battleship_tipplus(ctx, x, y, 90);
                break;
            case 3:
                this.draw_battleship_tipplus(ctx, x, y, 180);
                break;
            case 4:
                this.draw_battleship_tipplus(ctx, x, y, 270);
                break;
        }
    }

    draw_battleship_tipplus(ctx, x, y, th) {
        var r = 0.36;
        th = this.rotate_theta(th);
        ctx.beginPath();
        ctx.arc(x, y, r * this.size, Math.PI * 0.5 + th, Math.PI * 1.0 + th, false);
        ctx.moveTo(x - r * this.size * Math.sin(th), y + r * this.size * Math.cos(th));
        ctx.lineTo(x + r * Math.sqrt(2) * this.size * Math.sin(-th + 45 / 180 * Math.PI), y + r * Math.sqrt(2) * this.size * Math.cos(-th + 45 / 180 * Math.PI));
        ctx.lineTo(x + r * Math.sqrt(2) * this.size * Math.sin(-th + 135 / 180 * Math.PI), y + r * Math.sqrt(2) * this.size * Math.cos(-th + 135 / 180 * Math.PI));
        ctx.lineTo(x + r * Math.sqrt(2) * this.size * Math.sin(-th + 225 / 180 * Math.PI), y + r * Math.sqrt(2) * this.size * Math.cos(-th + 225 / 180 * Math.PI));
        ctx.lineTo(x - r * this.size * Math.sin(-th + 0.5 * Math.PI), y - r * this.size * Math.cos(-th + 0.5 * Math.PI));
        ctx.fill();
        ctx.stroke();
    }

    draw_angleloop(ctx, num, x, y, ccolor) {
        var r;
        switch (num) {
            case 1:
                r = 0.24;
                this.style.circle(ctx, 2, ccolor);
                this.draw_polygon(ctx, x, y, r, 3, 90);
                break;
            case 2:
                r = 0.24;
                this.style.circle(ctx, 5);
                ctx.fillStyle = ccolor || Color.GREY;
                this.draw_polygon(ctx, x, y, r, 4, 45);
                break;
            case 3:
                r = 0.215;
                this.style.circle(ctx, 1, ccolor);
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, r, 5, 90);
                break;
            case 4:
                r = 0.25;
                this.style.circle(ctx, 1);
                ctx.lineWidth = 2;
                this.draw_x(ctx, x, y, r);
                break;
        }
    }

    draw_firefly(ctx, num, x, y, ccolor) {
        var r1 = 0.36,
            r2 = 0.09;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
                var th = this.rotate_theta((num - 1) * 90 - 180);
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
            case 5:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                break;
        }
    }

    draw_sun_moon(ctx, num, x, y, ccolor) {
        var r1 = 0.36,
            r2 = 0.34;
        switch (num) {
            case 1:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                break;
            case 2:
                this.style.circle(ctx, 2, ccolor);
                ctx.beginPath();
                ctx.arc(x, y, r1 * this.size, -0.34 * Math.PI, 0.73 * Math.PI, false);
                ctx.arc(x - 0.12 * this.size, y - 0.08 * this.size, r2 * this.size, 0.67 * Math.PI, -0.28 * Math.PI, true);
                ctx.closePath();
                ctx.fill();
                break;
            case 3:
                this.style.font(ctx, 0.6 * this.size.toString(10), 10);
                text(ctx, "💡", x, y, 0.7 * this.size, this.size * 0.8);
                break;
            case 4:
                this.style.font(ctx, 0.6 * this.size.toString(10), 10);
                text(ctx, "💣", x + 0.04 * this.size, y + 0.04 * this.size, 0.7 * this.size, this.size * 0.8);
                break;
            case 5:
                this.style.font(ctx, 0.5 * this.size.toString(10), 10);
                text(ctx, "💣💣", x + 0.02 * this.size, y + 0.02 * this.size, 0.7 * this.size, this.size * 0.8);
                break;
        }
    }

    draw_pencils(ctx, num, x, y, ccolor) {
        var r = 0.2,
            th;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        ctx.fillStyle = ccolor || Color.BLACK;
        ctx.strokeStyle = ccolor || Color.BLACK;
        ctx.lineWidth = 2;
        ctx.lineJoin = "bevel"
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
                ctx.beginPath();
                th = this.rotate_theta(90 * (num - 1));
                ctx.moveTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th + Math.PI * 0.25)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th + Math.PI * 0.25)));
                ctx.lineTo(x, y);
                ctx.lineTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th - Math.PI * 0.25)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th - Math.PI * 0.25)));
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo((x + Math.sqrt(2) * 0.25 * this.size * Math.cos(th + Math.PI * 0.25)), (y + Math.sqrt(2) * 0.25 * this.size * Math.sin(th + Math.PI * 0.25)));
                ctx.lineTo(x, y);
                ctx.lineTo((x + Math.sqrt(2) * 0.25 * this.size * Math.cos(th - Math.PI * 0.25)), (y + Math.sqrt(2) * 0.25 * this.size * Math.sin(th - Math.PI * 0.25)));
                ctx.closePath();
                ctx.fill();
                break;
        }
    }

    draw_slovak(ctx, num, x, y, ccolor) {
        var r = 0.09,
            h = 0.37;
        switch (num) {
            case 1:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y + h * this.size, r);
                break;
            case 2:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x - 0.2 * this.size, y + h * this.size, r);
                this.draw_circle(ctx, x + 0.2 * this.size, y + h * this.size, r);
                break;
            case 3:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x - 0.25 * this.size, y + h * this.size, r);
                this.draw_circle(ctx, x + 0.0 * this.size, y + h * this.size, r);
                this.draw_circle(ctx, x + 0.25 * this.size, y + h * this.size, r);
                break;
            case 4:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x - 0.36 * this.size, y + h * this.size, r);
                this.draw_circle(ctx, x - 0.12 * this.size, y + h * this.size, r);
                this.draw_circle(ctx, x + 0.12 * this.size, y + h * this.size, r);
                this.draw_circle(ctx, x + 0.36 * this.size, y + h * this.size, r);
                break;
            case 5:
                this.style.font(ctx, 0.35 * this.size.toString(10), 1, ccolor);
                text(ctx, "?", x, y + h * this.size);
                break;
        }
    }

    draw_sudokuetc(ctx, num, x, y, ccolor) {
        switch (num) {
            case 1:
                var r = 0.14;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.fillStyle = ccolor || Color.GREY_LIGHT;
                this.draw_polygon(ctx, x - r * this.size, y + r * this.size, r * Math.sqrt(2), 4, 45);
                this.draw_polygon(ctx, x + r * this.size, y - r * this.size, r * Math.sqrt(2), 4, 45);
                ctx.fillStyle = Color.GREY_DARK;
                this.draw_polygon(ctx, x - r * this.size, y - r * this.size, r * Math.sqrt(2), 4, 45);
                this.draw_polygon(ctx, x + r * this.size, y + r * this.size, r * Math.sqrt(2), 4, 45);
                break;
            case 2:
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = ccolor || Color.GREY_LIGHT;
                ctx.lineWidth = 4;
                this.draw_circle(ctx, x, y, 0.71);
                break;
            case 3:
                var r = 0.99;
                this.style.circle(ctx, 3, ccolor);
                ctx.beginPath();
                ctx.moveTo(x, y + r * this.size);
                ctx.lineTo(x + r * this.size, y);
                ctx.lineTo(x, y - r * this.size);
                ctx.lineTo(x - r * this.size, y);
                ctx.closePath();
                ctx.fill();
                break;
            case 4:
                var r = 0.2 * this.size;
                var w = 1.8 * this.size;
                var h = 0.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "butt";
                ctx.lineWidth = 2;
                ctx.setLineDash([]);
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.stroke();
                break;
            case 5:
                var r = 0.2 * this.size;
                var w = 0.8 * this.size;
                var h = 1.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "butt";
                ctx.lineWidth = 2;
                ctx.setLineDash([]);
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.stroke();
                break;
            case 6:
                var r = 0.2 * this.size;
                var w = 2.8 * this.size;
                var h = 0.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "butt";
                ctx.lineWidth = 2;
                ctx.setLineDash([]);
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.stroke();
                break;
            case 7:
                var r = 0.2 * this.size;
                var w = 0.8 * this.size;
                var h = 2.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "butt";
                ctx.lineWidth = 2;
                ctx.setLineDash([]);
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.stroke();
                break;
        }
    }

    draw_sudokumore(ctx, num, x, y, ccolor) {
        switch (num) {
            case 1:
                var r = 0.4 * this.size;
                var w = 1.8 * this.size;
                var h = 0.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "round";
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
                if (this.version_lt(2, 25, 9)) {
                    ctx.fillStyle = Color.TRANSPARENTBLACK;
                } else {
                    ctx.fillStyle = Color.WHITE;
                }
                ctx.strokeStyle = ccolor || Color.GREY_DARK_LIGHT;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            case 2:
                var r = 0.4 * this.size;
                var w = 0.8 * this.size;
                var h = 1.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "round";
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
                if (this.version_lt(2, 25, 9)) {
                    ctx.fillStyle = Color.TRANSPARENTBLACK;
                } else {
                    ctx.fillStyle = Color.WHITE;
                }
                ctx.strokeStyle = ccolor || Color.GREY_DARK_LIGHT;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            case 3:
                var r = 0.4 * this.size;
                var w = 2.8 * this.size;
                var h = 0.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "round";
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
                if (this.version_lt(2, 25, 9)) {
                    ctx.fillStyle = Color.TRANSPARENTBLACK;
                } else {
                    ctx.fillStyle = Color.WHITE;
                }
                ctx.strokeStyle = ccolor || Color.GREY_DARK_LIGHT;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            case 4:
                var r = 0.4 * this.size;
                var w = 0.8 * this.size;
                var h = 2.8 * this.size;
                x = x - 0.40 * this.size;
                y = y - 0.40 * this.size;
                ctx.lineCap = "round";
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
                if (this.version_lt(2, 25, 9)) {
                    ctx.fillStyle = Color.TRANSPARENTBLACK;
                } else {
                    ctx.fillStyle = Color.WHITE;
                }
                ctx.strokeStyle = ccolor || Color.GREY_DARK_LIGHT;
                ctx.beginPath()
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.arcTo(x + w, y, x + w, y + r, r);
                ctx.lineTo(x + w, y + h - r);
                ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
                ctx.lineTo(x + r, y + h);
                ctx.arcTo(x, y + h, x, y + h - r, r);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            case 5:
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
                ctx.fillStyle = Color.WHITE;
                ctx.strokeStyle = ccolor || Color.GREY_DARK_LIGHT;
                this.draw_circle(ctx, x, y, 0.4);
                break;
        }
    }

    draw_arc(ctx, num, x, y, ccolor) {
        var th, th1, th2, th2a;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        ctx.fillStyle = ccolor || Color.BLACK;
        ctx.strokeStyle = ccolor || Color.BLACK;
        ctx.lineWidth = 3;
        ctx.lineJoin = "bevel"
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
                ctx.beginPath();
                // This is to not break old puzzles which were constructed assuming this arc bug. Check PR 109.
                if (this.version_ge(3, 0, 5)) {
                    th1 = this.rotate_theta(45 + 90 * (num - 1));
                    th2 = this.rotate_theta(225 + 90 * (num - 1));
                    th2a = this.rotate_theta(315 + 90 * (num - 1));
                    ctx.moveTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th1)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th1)));
                    ctx.arcTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th2a)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th2a)), (x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th2)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th2)), this.size);
                } else {
                    th = this.rotate_theta(90 * (num - 1));
                    ctx.moveTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th + Math.PI * 0.25)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th + Math.PI * 0.25)));
                    ctx.arcTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th - Math.PI * 0.25)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th - Math.PI * 0.25)), (x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th - Math.PI * 0.75)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th - Math.PI * 0.75)), this.size);
                }
                ctx.stroke();
                break;
            case 5:
            case 6:
                ctx.beginPath();
                // This is to not break old puzzles which were constructed assuming this arc bug. Check PR 109.
                if (this.version_ge(3, 0, 5)) {
                    th1 = this.rotate_theta(45 + 90 * (num - 5));
                    th2 = this.rotate_theta(225 + 90 * (num - 5));
                    ctx.moveTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th1)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th1)));
                    ctx.lineTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th2)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th2)));
                } else {
                    th = this.rotate_theta(90 * (num - 5));
                    ctx.moveTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th + Math.PI * 0.25)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th + Math.PI * 0.25)));
                    ctx.lineTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(th - Math.PI * 0.75)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(th - Math.PI * 0.75)));
                }
                ctx.stroke();
        }
    }

    draw_darts(ctx, num, x, y, ccolor) {
        this.style.circle(ctx, 13, ccolor);
        if (1 <= num, num <= 4) {
            for (var i = 1; i <= num; i++) {
                this.draw_circle(ctx, x, y, Math.sqrt(2) * 0.5 * (2 * i - 1));
            }
        }
        for (var i = 0; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(Math.PI * 0.5 * i)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(Math.PI * 0.5 * i)));
            ctx.lineTo((x + Math.sqrt(2) * 0.5 * this.size * Math.cos(Math.PI * 0.5 * i) * (2 * num - 1)), (y + Math.sqrt(2) * 0.5 * this.size * Math.sin(Math.PI * 0.5 * i) * (2 * num - 1)));
            ctx.stroke();
        }
    }

    draw_spans(ctx, num, x, y, ccolor) {
        var h = 0.15;
        switch (num) {
            case 1:
                this.style.circle(ctx, 8);
                ctx.lineWidth = 3;
                ctx.beginPath()
                ctx.moveTo(x + 0.5 * this.size, y - h * this.size);
                ctx.lineTo(x + 0.5 * this.size, y + h * this.size);
                ctx.lineTo(x + h * this.size, y + 0.5 * this.size);
                ctx.lineTo(x - h * this.size, y + 0.5 * this.size);
                ctx.lineTo(x - 0.5 * this.size, y + h * this.size);
                ctx.lineTo(x - 0.5 * this.size, y - h * this.size);
                ctx.lineTo(x - h * this.size, y - 0.5 * this.size);
                ctx.lineTo(x + h * this.size, y - 0.5 * this.size);
                ctx.lineTo(x + 0.5 * this.size, y - h * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
        }
    }

    draw_neighbors(ctx, num, x, y, ccolor) {
        var r = 0.85;
        switch (num) {
            case 1:
                this.style.circle(ctx, 1);
                ctx.fillStyle = Color.GREY;
                this.draw_polygon(ctx, x, y, 1 / Math.sqrt(2), 4, 45);
                ctx.fillStyle = ccolor || Color.GREY_LIGHT;
                this.draw_polygon(ctx, x, y, r / Math.sqrt(2), 4, 45);
                break;
        }
    }

    draw_polyomino(ctx, num, x, y, ccolor) {
        ctx.setLineDash([]);
        ctx.fillStyle = ccolor || Color.GREY_LIGHT;
        ctx.strokeStyle = Color.BLACK;
        ctx.lineWidth = 1.2;
        ctx.lineCap = "butt";
        var r = 0.25;
        for (var i = 0; i < 9; i++) {
            if (num[i] === 1) {
                this.draw_polygon(ctx, x + (i % 3 - 1) * r * this.size, y + ((i / 3 | 0) - 1) * r * this.size, r * 0.5 * Math.sqrt(2), 4, 45);
            }
        }
    }

    draw_polyhex(ctx, num, x, y, ccolor) {
        ctx.setLineDash([]);
        ctx.fillStyle = ccolor || Color.GREY_LIGHT;
        ctx.strokeStyle = Color.BLACK;
        ctx.lineWidth = 1.2;
        ctx.lineCap = "butt";
        var r = 0.2;
        var degrees = [-120, -60, 180, null, 0, 120, 60];
        var r2 = r * 1.23;
        for (var i = 0; i < 7; i++) {
            if (num[i] === 1) {
                if (i == 3) {
                    this.draw_polygon(ctx, x, y, r * 0.5 * Math.sqrt(2), 6, 30);
                } else {
                    this.draw_polygon(ctx, x + this.size * r2 * Math.cos(degrees[i] * Math.PI / 180), y + this.size * r2 * Math.sin(degrees[i] * Math.PI / 180), r * 0.5 * Math.sqrt(2), 6, 30);
                }
            }
        }
    }
}
