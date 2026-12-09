// Symbol glyphs as they differ on non-square boards.
//
// PORTED, not rewritten: lifted from Penpa+ (docs/js/class_hex.js, class_tri.js,
// class_pyramid.js, class_uniform.js; MIT, (c) Opt-Pan and Swaroop Guggilam) by
// tools/port_board_glyphs.py with only mechanical renames. Each class holds just
// the methods its board draws differently from the class it extends (sizes that
// fit the cell, six directions instead of four or eight, and so on).
// Regenerate rather than hand-edit.

import { Color, text, arrow } from './style.js';
import { Glyphs } from './glyphs.js';

class Glyphs_hex extends Glyphs {
    draw(ctx, x, y, num, sym, ccolor, i) {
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
                this.draw_polygon(ctx, x, y, 0.5, 4, 45);
                break;
            case "square_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 4, 45);
                break;
            case "square_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.35, 4, 45);
                break;
            case "square_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.22, 4, 45);
                break;
            case "square_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.13, 4, 45);
                break;
            case "triup_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.5, 3, 90);
                break;
            case "triup_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 3, 90);
                break;
            case "triup_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.25, 3, 90);
                break;
            case "triup_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.16, 3, 90);
                break;
            case "tridown_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.5, 3, -90);
                break;
            case "tridown_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 3, -90);
                break;
            case "tridown_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.25, 3, -90);
                break;
            case "tridown_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.16, 3, -90);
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
                this.draw_polygon(ctx, x, y, 0.58, 6, 30);
                break;
            case "hexpoint_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.43, 6, 30);
                break;
            case "hexpoint_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.35, 6, 30);
                break;
            case "hexpoint_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.22, 6, 30);
                break;
            case "hexpoint_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.13, 6, 30);
                break;
            case "hexflat_LL":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.58, 6, 0);
                break;
            case "hexflat_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.43, 6, 0);
                break;
            case "hexflat_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.35, 6, 0);
                break;
            case "hexflat_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.22, 6, 0);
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
                this.style.font(ctx, 0.8 * this.size.toString(10), 2, ccolor);
                this.draw_math(ctx, num, x, y + 0.05 * this.size);
                break;
            case "degital":
                this.draw_degital(ctx, num, x, y, 2, ccolor);
                break;
            case "degital_B":
                this.draw_degital(ctx, num, x, y, 2, ccolor);
                break;
            case "degital_E":
                this.draw_degital(ctx, num, x, y, 12);
                break;
            case "degital_G":
                this.draw_degital(ctx, num, x, y, 3);
                break;
            case "degital_f":
                this.draw_degital_f(ctx, num, x, y, ccolor);
                break;
            case "dice":
                this.style.circle(ctx, 2, ccolor);
                this.draw_dice(ctx, num, x, y);
                break;
            case "pills":
                this.style.circle(ctx, 3, ccolor);
                this.draw_pills(ctx, num, x, y, ccolor);
                break;

            /* arrow */
            case "arrow_B_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_W":
                this.style.circle(ctx, 1, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_N_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_W":
                this.style.circle(ctx, 1, ccolor);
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
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowtri(ctx, num, x, y);
                break;
            case "arrow_tri_W":
                this.style.circle(ctx, 1, ccolor);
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
                this.style.circle(ctx, 2, ccolor);
                this.draw_battleship(ctx, num, x, y);
                break;
            case "battleship_G":
                this.style.circle(ctx, 3);
                ctx.fillStyle = Color.GREY;
                this.draw_battleship(ctx, num, x, y);
                break;
            case "battleship_W":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 2;
                this.draw_battleship(ctx, num, x, y);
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
            case "polyomino":
                this.draw_polyomino(ctx, num, x, y, ccolor);
                break;
            case "polyhex":
                this.draw_polyhex(ctx, num, x, y, ccolor);
                break;
            //case "pencils":
            //  this.draw_pencils(ctx,num,x,y);
            //  break;
        }
    }

    draw_ast(ctx, x, y, r) {
        var th;
        th = 90 + this.theta % 60;
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(th * (Math.PI / 180)) * this.size, y + r * Math.sin(th * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos((th + 180) * (Math.PI / 180)) * this.size, y + r * Math.sin((th + 180) * (Math.PI / 180)) * this.size);
        ctx.stroke();
        th = 30 + this.theta % 60;
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(th * (Math.PI / 180)) * this.size, y + r * Math.sin(th * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos((th + 180) * (Math.PI / 180)) * this.size, y + r * Math.sin((th + 180) * (Math.PI / 180)) * this.size);
        ctx.stroke();
        th = 150 + this.theta % 60;
        ctx.beginPath();
        ctx.moveTo(x + r * Math.cos(th * (Math.PI / 180)) * this.size, y + r * Math.sin(th * (Math.PI / 180)) * this.size);
        ctx.lineTo(x + r * Math.cos((th + 180) * (Math.PI / 180)) * this.size, y + r * Math.sin((th + 180) * (Math.PI / 180)) * this.size);
        ctx.stroke();
    }

    draw_tri(ctx, num, x, y) {
        var r = 0.5;
        switch (num) {
            case 1:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 4:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 3:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 2:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 5:
                this.style.circle(ctx, 2);
                draw_square(ctx, x, y, r);
                break;
            case 6:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 7:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 8:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 9:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 0:
                this.style.circle(ctx, 3);
                draw_square(ctx, x, y, r);
                break;
        }
    }

    draw_cross(ctx, num, x, y) {
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                var th = this.rotate_theta(i * 60 - 180);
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
        }
    }

    draw_framelinesym(ctx, num, x, y, ccolor) {
        var r = 0.32;
        ctx.setLineDash([]);
        ctx.lineCap = "round";
        ctx.fillStyle = Color.TRANSPARENTBLACK;
        ctx.strokeStyle = Color.BLACK;
        ctx.lineWidth = 3;
        switch (num) {
            case 1:
                this.style.line(ctx, 115, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 2:
                this.style.line(ctx, 15, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 3:
                this.style.line(ctx, 16, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 4:
                this.style.line(ctx, 110, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 5:
                this.style.line(ctx, 115, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 6:
                this.style.line(ctx, 15, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 7:
                this.style.line(ctx, 16, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
                break;
            case 8:
                this.style.line(ctx, 110, ccolor);
                r = r / Math.sqrt(2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.stroke();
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
            case 5:
            case 6:
                ctx.beginPath();
                th = this.rotate_theta((num - 1) * 60 + 45);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 180);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 315);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.fill();
                ctx.stroke();
                break;
            /*//for square
            case 5:
              this.style.circle(ctx,10);
              ctx.beginPath();
              ctx.moveTo(x+0.07*this.size,y+0.2*this.size);
              ctx.lineTo(x-0.07*this.size,y+0*this.size);
              ctx.lineTo(x+0.07*this.size,y-0.2*this.size);
              ctx.stroke();
              break;*/
        }
    }

    draw_degital(ctx, num, x, y, style, ccolor) {
        this.style.circle(ctx, style, ccolor);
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
        this.draw_degital(ctx, num, x, y, 2, ccolor);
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
            if (num <= 6) {
                th = this.rotate_theta((num - 1) * 60 - 180);
            } else {
                th = this.rotate_theta((num - 7) * 180 - 90);
            }
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                [0, w1 * this.size, r1 * this.size, w1 * this.size, r2 * this.size, w2 * this.size, r3 * this.size, w3 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowGP_C(ctx, num, x, y) {
        if (num > 0 && num <= 8) {
            var th;
            if (num <= 6) {
                th = this.rotate_theta((num - 1) * 60 - 180);
            } else {
                th = this.rotate_theta((num - 7) * 180 - 90);
            }
            this.draw_circle(ctx, x, y, 0.4);
            this.draw_arrowGP(ctx, num, x + 0.6 * this.size * Math.cos(th), y + 0.6 * this.size * Math.sin(th));
        }
    }

    draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri) {
        var th;
        if (num > 0 && num <= 6) {
            th = this.rotate_theta((num - 1) * 60 - 180);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
            ctx.fill();
            ctx.stroke();
        } else if (num >= 7 && num <= 8) {
            th = this.rotate_theta((num - 7) * 180 - 90);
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
        var ri = -0.18;
        var th;
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                th = this.rotate_theta(i * 60 - 180);
                ctx.beginPath();
                arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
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
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                this.draw_arrow(ctx, i + 1, x, y, len1, len2, w1, w2, ri);
            }
        }
    }

    draw_kakuro(ctx, num, x, y, ccolor) {
        var th = this.rotate_theta(90) * 180 / Math.PI;
        switch (num) {
            case 1:
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTWHITE;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * 2 / Math.sqrt(3), 6, th);
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.WHITE;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, 0.5 * 2 / Math.sqrt(3));
                break;
            case 2:
                ctx.fillStyle = ccolor || Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTWHITE;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * 2 / Math.sqrt(3), 6, th);
                break;
            case 3:
                ctx.fillStyle = Color.GREY_LIGHT;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * 2 / Math.sqrt(3), 6, th);
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, 0.5 * 2 / Math.sqrt(3));
                break;
            case 4:
                ctx.fillStyle = Color.GREY_LIGHT;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * 2 / Math.sqrt(3), 6, th);
                break;
            case 5:
                ctx.fillStyle = Color.WHITE;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * 2 / Math.sqrt(3), 6, th);
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, 0.5 * 2 / Math.sqrt(3));
                break;
            case 6:
                ctx.fillStyle = Color.WHITE;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_polygon(ctx, x, y, 0.5 * 2 / Math.sqrt(3), 6, th);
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
                this.draw_ast(ctx, x, y, r * 2 / Math.sqrt(3));
                break;
            case 2:
                var r = 0.33;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, r * 2 / Math.sqrt(3));
                break;
            case 3:
                var r = 0.5;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.WHITE;
                ctx.lineWidth = 1;
                this.draw_ast(ctx, x, y, r * 2 / Math.sqrt(3));
                break;
        }
    }

    draw_battleship(ctx, num, x, y) {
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
                this.draw_polygon(ctx, x, y, 0.47, 4, th);
                break;
            case 3:
                th = this.rotate_theta(105) * 180 / Math.PI;
                this.draw_polygon(ctx, x, y, 0.47, 4, th);
                break;
            case 4:
                th = this.rotate_theta(165) * 180 / Math.PI;
                this.draw_polygon(ctx, x, y, 0.47, 4, th);
                break;
            case 5:
                this.draw_battleship_tip(ctx, x, y, 0);
                break;
            case 6:
                this.draw_battleship_tip(ctx, x, y, 60);
                break;
            case 7:
                this.draw_battleship_tip(ctx, x, y, 120);
                break;
            case 8:
                this.draw_battleship_tip(ctx, x, y, 180);
                break;
            case 9:
                this.draw_battleship_tip(ctx, x, y, 240);
                break;
            case 0:
                this.draw_battleship_tip(ctx, x, y, 300);
                break;

        }
    }

    draw_battleship_tip(ctx, x, y, th) {
        var r = 0.35;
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
            case 5:
            case 6:
                var th = this.rotate_theta((num - 1) * 60 - 180);
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
            case 7:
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
                text(ctx, "💣", x, y, 0.7 * this.size, this.size * 0.8);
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
        }
    }

    draw_arc() { throw new TypeError("not drawn on this board"); }

    draw_arrow4() { throw new TypeError("not drawn on this board"); }

    draw_arrow8() { throw new TypeError("not drawn on this board"); }

    draw_arrowfouredge() { throw new TypeError("not drawn on this board"); }

    draw_arrowfourtip() { throw new TypeError("not drawn on this board"); }

    draw_bars() { throw new TypeError("not drawn on this board"); }

    draw_battleship_tipplus() { throw new TypeError("not drawn on this board"); }

    draw_battleshipplus() { throw new TypeError("not drawn on this board"); }

    draw_darts() { throw new TypeError("not drawn on this board"); }

    draw_neighbors() { throw new TypeError("not drawn on this board"); }

    draw_pencils() { throw new TypeError("not drawn on this board"); }

    draw_rectbar() { throw new TypeError("not drawn on this board"); }

    draw_slash() { throw new TypeError("not drawn on this board"); }

    draw_slovak() { throw new TypeError("not drawn on this board"); }

    draw_spans() { throw new TypeError("not drawn on this board"); }

    draw_sudokumore() { throw new TypeError("not drawn on this board"); }
}

class Glyphs_tri extends Glyphs_hex {
    draw(ctx, x, y, num, sym, ccolor, i) {
        switch (sym) {
            /* figure */
            case "circle_L":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.25);
                    this.draw_circle(ctx, x, y, 0.2);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.25);
                }
                break;
            case "circle_M":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.2);
                    this.draw_circle(ctx, x, y, 0.15);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.2);
                }
                break;
            case "circle_S":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.13);
                    this.draw_circle(ctx, x, y, 0.09);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.13);
                }
                break;
            case "circle_SS":
                if (num === 0) {
                    this.style.circle(ctx, 1);
                    this.draw_circle(ctx, x, y, 0.1);
                    this.draw_circle(ctx, x, y, 0.06);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.1);
                }
                break;
            case "square_LL":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.5, 4, 45);
                break;
            case "square_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 4, 45);
                break;
            case "square_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.3, 4, 45);
                break;
            case "square_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.22, 4, 45);
                break;
            case "square_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.13, 4, 45);
                break;
            case "triup_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.5, 3, 90);
                break;
            case "triup_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 3, 90);
                break;
            case "triup_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.16, 3, 90);
                break;
            case "tridown_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.5, 3, -90);
                break;
            case "tridown_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.4, 3, -90);
                break;
            case "tridown_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.16, 3, -90);
                break;
            case "diamond_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.43, 4, 0);
                break;
            case "diamond_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.25, 4, 0);
                break;
            case "diamond_S":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.17, 4, 0);
                break;
            case "diamond_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y, 0.11, 4, 0);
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

            //number
            case "inequality":
                this.style.circle(ctx, 10, ccolor);
                this.draw_inequality(ctx, num, x, y);
                break;
            case "math":
                this.style.font(ctx, 0.4 * this.size.toString(10), 1, ccolor);
                this.draw_math(ctx, num, x, y + 0.05 * this.size);
                break;
            case "math_G":
                this.style.font(ctx, 0.4 * this.size.toString(10), 2, ccolor);
                this.draw_math(ctx, num, x, y + 0.05 * this.size);
                break;
            case "degital":
                this.draw_degital(ctx, num, x, y, ccolor);
                break;
            case "degital_f":
                this.draw_degital_f(ctx, num, x, y, ccolor);
                break;
            case "dice":
                this.style.circle(ctx, 2, ccolor);
                this.draw_dice(ctx, num, x, y);
                break;
            /*
  case "pills":
    this.style.circle(ctx, 3, ccolor);
    this.draw_pills(ctx,num,x,y);
    break;
*/
            /* arrow */
            case "arrow_B_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_W":
                this.style.circle(ctx, 1, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_N_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_W":
                this.style.circle(ctx, 1, ccolor);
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
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowtri(ctx, num, x, y);
                break;
            case "arrow_tri_W":
                this.style.circle(ctx, 1, ccolor);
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
                this.style.circle(ctx, 2, ccolor);
                this.draw_battleship(ctx, num, x, y);
                break;
            case "battleship_G":
                this.style.circle(ctx, 3);
                ctx.fillStyle = Color.GREY;
                this.draw_battleship(ctx, num, x, y);
                break;
            case "battleship_W":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 2;
                this.draw_battleship(ctx, num, x, y);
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
            case "polyomino":
                this.draw_polyomino(ctx, num, x, y, ccolor);
                break;
            //case "pencils":
            //  this.draw_pencils(ctx,num,x,y);
            //  break;
        }
    }

    draw_ox(ctx, num, x, y) {
        var r = 0.2;
        switch (num) {
            case 1:
                this.draw_circle(ctx, x, y, r);
                break;
            case 2:
                this.draw_polygon(ctx, x, y, 0.22, 3, 90);
                break;
            case 3:
                this.draw_polygon(ctx, x, y, 0.22, 4, 45);
                break;
            case 4:
                this.draw_x(ctx, x, y, r);
                break;
            case 5:
                r = 0.2;
                ctx.beginPath();
                ctx.moveTo(x + r * Math.cos(45 * (Math.PI / 180)) * this.size, y + r * Math.sin(45 * (Math.PI / 180)) * this.size);
                ctx.lineTo(x + r * Math.cos(225 * (Math.PI / 180)) * this.size, y + r * Math.sin(225 * (Math.PI / 180)) * this.size);
                ctx.stroke();
                break;
            case 6:
                r = 0.2;
                ctx.beginPath();
                ctx.moveTo(x + r * Math.cos(135 * (Math.PI / 180)) * this.size, y + r * Math.sin(135 * (Math.PI / 180)) * this.size);
                ctx.lineTo(x + r * Math.cos(315 * (Math.PI / 180)) * this.size, y + r * Math.sin(315 * (Math.PI / 180)) * this.size);
                ctx.stroke();
                break;
            case 7:
                this.draw_x(ctx, x, y, 0.2);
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
                r = 0.15;
                this.draw_circle(ctx, x, y, r);
                this.draw_x(ctx, x, y, 0.25);
                break;
        }
    }

    draw_tri(ctx, num, x, y) {
        var r = 0.4;
        switch (num) {
            case 1:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 4:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 3:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 2:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 5:
                this.style.circle(ctx, 2);
                draw_square(ctx, x, y, r);
                break;
            case 6:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 7:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 8:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 9:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 0:
                this.style.circle(ctx, 3);
                draw_square(ctx, x, y, r);
                break;
        }
    }

    draw_cross(ctx, num, x, y) {
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                var th = this.rotate_theta((i - 1) * 60 - 30 + 180);
                ctx.beginPath();
                ctx.moveTo(x + ctx.lineWidth * Math.sqrt(6) / 6 * Math.cos(th), y + ctx.lineWidth ** Math.sqrt(3) / 6 * Math.sin(th));
                ctx.lineTo(x - Math.sqrt(3) / 6 * this.size * Math.cos(th), y - Math.sqrt(3) / 6 * this.size * Math.sin(th));
                ctx.stroke();
            }
        }
    }

    draw_inequality(ctx, num, x, y) {
        var th;
        var len = 0.1;
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
            case 6:
                ctx.beginPath();
                th = this.rotate_theta((num - 1) * 60 + 75);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 210);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 345);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.fill();
                ctx.stroke();
                break;
            /*//for square
            case 5:
              this.style.circle(ctx,10);
              ctx.beginPath();
              ctx.moveTo(x+0.07*this.size,y+0.2*this.size);
              ctx.lineTo(x-0.07*this.size,y+0*this.size);
              ctx.lineTo(x+0.07*this.size,y-0.2*this.size);
              ctx.stroke();
              break;*/
        }
    }

    draw_math(ctx, num, x, y) {
        switch (num) {
            case 1:
                ctx.font = 0.4 * this.size + "px sans-serif";
                text(ctx, "\u{221E}", x, y);
                break;
            case 2:
                text(ctx, "＋", x, y);
                break;
            case 3:
                text(ctx, "－", x, y);
                break;
            case 4:
                text(ctx, "×", x, y);
                break;
            case 5:
                text(ctx, "＊", x, y);
                break;
            case 6:
                text(ctx, "÷", x, y);
                break;
            case 7:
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

    draw_degital(ctx, num, x, y, ccolor) {
        this.style.circle(ctx, 2, ccolor);
        var w1, w2, w3, w4, z1, z2;
        z1 = 0.1;
        z2 = 0.01;
        w3 = 0.033;
        w4 = 0.033;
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
        z1 = 0.1;
        z2 = 0.01;
        w3 = 0.033;
        w4 = 0.033;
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
        this.draw_degital(ctx, num, x, y, ccolor);
    }

    draw_arrowB(ctx, num, x, y) {
        var len1 = 0.2; //nemoto
        var len2 = 0.25; //tip
        var w1 = 0.1;
        var w2 = 0.2;
        var ri = -0.2;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowN(ctx, num, x, y) {
        var len1 = 0.2; //nemoto
        var len2 = 0.25; //tip
        var w1 = 0.02;
        var w2 = 0.1;
        var ri = -0.15;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowS(ctx, num, x, y) {
        var len1 = 0.2; //nemoto
        var len2 = 0.2; //tip
        var w1 = 0.02;
        var w2 = 0.08;
        var ri = -0.12;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowGP_C(ctx, num, x, y) {
        if (num > 0 && num <= 8) {
            var th;
            if (num <= 6) {
                th = this.rotate_theta((num - 1) * 60 - 180);
            } else {
                th = this.rotate_theta((num - 7) * 180 - 90);
            }
            this.draw_circle(ctx, x, y, 0.3);
            this.draw_arrowGP(ctx, num, x + 0.5 * this.size * Math.cos(th), y + 0.5 * this.size * Math.sin(th));
        }
    }

    draw_arrowShort(ctx, num, x, y) {
        var len1 = 0.2; //nemoto
        var len2 = 0.2; //tip
        var w1 = 0.1;
        var w2 = 0.21;
        var ri = -0.25;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowtri(ctx, num, x, y) {
        var len1 = 0.15; //nemoto
        var len2 = 0.25; //tip
        var w1 = 0;
        var w2 = 0.2;
        var ri = 0;
        this.draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri);
    }

    draw_arrowcross(ctx, num, x, y) {
        var w1 = 0.025;
        var w2 = 0.08;
        var len1 = 0.5 * w1; //nemoto
        var len2 = 0.3; //tip
        var ri = -0.13;
        var th;
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                th = this.rotate_theta(i * 60 - 180);
                ctx.beginPath();
                arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th),
                    [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                ctx.fill();
            }
        }
    }

    draw_arroweight(ctx, num, x, y) {
        var len1 = -0.15; //nemoto
        var len2 = 0.3; //tip
        var w1 = 0.025;
        var w2 = 0.06;
        var ri = -0.08;
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                this.draw_arrow(ctx, i + 1, x, y, len1, len2, w1, w2, ri);
            }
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
                this.style.font(ctx, 0.8 * this.size.toString(10), 1);
                text(ctx, "～", x, y - 0.11 * this.size);
                text(ctx, "～", x, y + 0.09 * this.size);
                text(ctx, "～", x, y + 0.29 * this.size);
                break;
        }
    }

    draw_star(ctx, num, x, y, ccolor) {
        var r1 = 0.25;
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
                var r = 0.3;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_x(ctx, x, y, r)
                break;
        }
    }

    draw_sun_moon(ctx, num, x, y, ccolor) {
        var r1 = 0.22,
            r2 = 0.20;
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
                this.style.font(ctx, 0.4 * this.size.toString(10), 10);
                text(ctx, "💡", x, y, 0.5 * this.size, this.size * 0.6);
                break;
            case 4:
                this.style.font(ctx, 0.4 * this.size.toString(10), 10);
                text(ctx, "💣", x, y, 0.5 * this.size, this.size * 0.6);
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
                ctx.fillStyle = ccolor || Color.TRANSPARENTBLACK;
                ctx.strokeStyle = Color.GREY_LIGHT;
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
                ctx.fillStyle = Color.TRANSPARENT;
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

    draw_pills() { throw new TypeError("not drawn on this board"); }

    draw_polyhex() { throw new TypeError("not drawn on this board"); }
}

class Glyphs_pyramid extends Glyphs_hex {
    draw(ctx, x, y, num, sym, ccolor, i) {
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
                    this.draw_circle(ctx, x, y, 0.11);
                    this.draw_circle(ctx, x, y, 0.06);
                } else {
                    this.style.circle(ctx, num, ccolor);
                    this.draw_circle(ctx, x, y, 0.11);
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
                this.draw_polygon(ctx, x, y, 0.11 * Math.sqrt(2), 4, 45);
                break;
            case "triup_L":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y + 0.5 * 0.25 * this.size, 0.5, 3, 90);
                break;
            case "triup_M":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y + 0.4 * 0.25 * this.size, 0.4, 3, 90);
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
            case "tridown_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y - 0.16 * 0.25 * this.size, 0.16, 3, -90);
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
                this.draw_tri(ctx, num, x, y);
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
                this.style.font(ctx, 0.8 * this.size.toString(10), 2, ccolor);
                this.draw_math(ctx, num, x, y + 0.05 * this.size);
                break;
            case "degital":
                this.draw_degital(ctx, num, x, y, ccolor);
                break;
            case "degital_f":
                this.draw_degital_f(ctx, num, x, y, ccolor);
                break;
            case "dice":
                this.style.circle(ctx, 2, ccolor);
                this.draw_dice(ctx, num, x, y);
                break;
            case "pills":
                this.style.circle(ctx, 3, ccolor);
                this.draw_pills(ctx, num, x, y);
                break;

            /* arrow */
            case "arrow_B_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_W":
                this.style.circle(ctx, 1, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_N_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_W":
                this.style.circle(ctx, 1, ccolor);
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
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowtri(ctx, num, x, y);
                break;
            case "arrow_tri_W":
                this.style.circle(ctx, 1, ccolor);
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
                this.style.circle(ctx, 2, ccolor);
                this.draw_battleship(ctx, num, x, y);
                break;
            case "battleship_G":
                this.style.circle(ctx, 3);
                ctx.fillStyle = Color.GREY;
                this.draw_battleship(ctx, num, x, y);
                break;
            case "battleship_W":
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.fillStyle = Color.TRANSPARENTBLACK;
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 2;
                this.draw_battleship(ctx, num, x, y);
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
            case "polyomino":
                this.draw_polyomino(ctx, num, x, y, ccolor);
                break;
            case "pencils":
                this.draw_pencils(ctx, num, x, y, ccolor);
                break;
        }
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

    draw_tri(ctx, num, x, y) {
        var r = 0.5;
        switch (num) {
            case 1:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 4:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 3:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 2:
                this.style.circle(ctx, 2);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 5:
                this.style.circle(ctx, 2);
                this.draw_polygon(ctx, x, y, r * Math.sqrt(2), 4, 45);
                break;
            case 6:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 7:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 8:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.fill();
                break;
            case 9:
                this.style.circle(ctx, 3);
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.fill();
                break;
            case 0:
                this.style.circle(ctx, 3);
                this.draw_polygon(ctx, x, y, r * Math.sqrt(2), 4, 45);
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
            case 5:
            case 6:
                ctx.beginPath();
                th = this.rotate_theta((num - 1) * 60 + 45);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 180);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 315);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.fill();
                ctx.stroke();
                break;
            case 7:
                ctx.beginPath();
                th = this.rotate_theta(90 + 45);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta(90 + 180);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta(90 + 315);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.fill();
                ctx.stroke();
                break;
            case 8:
                ctx.beginPath();
                th = this.rotate_theta(270 + 45);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta(270 + 180);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta(270 + 315);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.fill();
                ctx.stroke();
                break;
        }
    }

    draw_degital(ctx, num, x, y, ccolor) {
        this.style.circle(ctx, 2, ccolor);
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
        this.draw_degital(ctx, num, x, y, ccolor);
    }

    draw_pills(ctx, num, x, y, ccolor) {
        var r = 0.15;
        ctx.fillStyle = ccolor || Color.GREY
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
                this.style.font(ctx, 0.8 * this.size.toString(10), 1);
                text(ctx, "～", x, y - 0.11 * this.size);
                text(ctx, "～", x, y + 0.09 * this.size);
                text(ctx, "～", x, y + 0.29 * this.size);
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

    draw_pencils(ctx, num, x, y, ccolor) {
        var r = 0.2;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        ctx.fillStyle = ccolor || Color.BLACK;
        ctx.strokeStyle = Color.BLACK;
        ctx.lineWidth = 2;
        ctx.lineJoin = "bevel"
        switch (num) {
            case 1:
                ctx.beginPath();
                ctx.moveTo(x + 0.5 * this.size, y - 0.5 * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x + 0.5 * this.size, y + 0.5 * this.size);
                ctx.closePath();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y - r * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x + r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.fill();
                break;
            case 2:
                ctx.beginPath();
                ctx.moveTo(x + 0.5 * this.size, y + 0.5 * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x - 0.5 * this.size, y + 0.5 * this.size);
                ctx.closePath();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x + r * this.size, y + r * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x - r * this.size, y + r * this.size);
                ctx.closePath();
                ctx.fill();
                break;
            case 3:
                ctx.beginPath();
                ctx.moveTo(x - 0.5 * this.size, y + 0.5 * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x - 0.5 * this.size, y - 0.5 * this.size);
                ctx.closePath();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y + r * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x - r * this.size, y - r * this.size);
                ctx.closePath();
                ctx.fill();
                break;
            case 4:
                ctx.beginPath();
                ctx.moveTo(x - 0.5 * this.size, y - 0.5 * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x + 0.5 * this.size, y - 0.5 * this.size);
                ctx.closePath();
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(x - r * this.size, y - r * this.size);
                ctx.lineTo(x, y);
                ctx.lineTo(x + r * this.size, y - r * this.size);
                ctx.closePath();
                ctx.fill();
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
                ctx.fillStyle = ccolor || Color.TRANSPARENTBLACK;
                ctx.strokeStyle = Color.GREY_LIGHT;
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
        }
    }

    draw_polyhex() { throw new TypeError("not drawn on this board"); }
}

class Glyphs_truncated_square extends Glyphs_hex {
    draw(ctx, x, y, num, sym, ccolor, loc) {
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
            case "tridown_SS":
                this.style.circle(ctx, num, ccolor);
                this.draw_polygon(ctx, x, y - 0.16 * 0.25 * this.size, 0.16, 3, -90);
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
                this.style.font(ctx, 0.8 * this.size.toString(10), 2, ccolor);
                this.draw_math(ctx, num, x, y + 0.05 * this.size);
                break;
            case "degital":
                this.draw_degital(ctx, num, x, y, ccolor);
                break;
            case "degital_f":
                this.draw_degital_f(ctx, num, x, y, ccolor);
                break;
            case "dice":
                this.style.circle(ctx, 2, ccolor);
                this.draw_dice(ctx, num, x, y);
                break;
            case "pills":
                this.style.circle(ctx, 3, ccolor);
                this.draw_pills(ctx, num, x, y);
                break;

            /* arrow */
            case "arrow_B_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_B_W":
                this.style.circle(ctx, 1, ccolor);
                this.draw_arrowB(ctx, num, x, y);
                break;
            case "arrow_N_B":
                this.style.circle(ctx, 2, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_G":
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowN(ctx, num, x, y);
                break;
            case "arrow_N_W":
                this.style.circle(ctx, 1, ccolor);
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
                this.style.circle(ctx, 3, ccolor);
                this.draw_arrowtri(ctx, num, x, y);
                break;
            case "arrow_tri_W":
                this.style.circle(ctx, 1, ccolor);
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
            // case "kakuro":
            //     this.draw_kakuro(ctx, num, x, y, ccolor);
            //     break;
            // case "compass":
            //     this.draw_compass(ctx, num, x, y, ccolor);
            //     break;
            case "star":
                this.draw_star(ctx, num, x, y, loc, ccolor);
                break;
            case "tents":
                this.draw_tents(ctx, num, x, y, ccolor);
                break;
            // case "battleship_B":
            //     this.style.circle(ctx, 2);
            //     this.draw_battleship(ctx, num, x, y, ccolor);
            //     break;
            // case "battleship_G":
            //     this.style.circle(ctx, 3);
            //     ctx.fillStyle = Color.GREY;
            //     this.draw_battleship(ctx, num, x, y);
            //     break;
            // case "battleship_W":
            //     ctx.setLineDash([]);
            //     ctx.lineCap = "butt";
            //     ctx.fillStyle = Color.TRANSPARENTBLACK;
            //     ctx.strokeStyle = Color.BLACK;
            //     ctx.lineWidth = 2;
            //     this.draw_battleship(ctx, num, x, y);
            //     break;
            case "angleloop":
                this.draw_angleloop(ctx, num, x, y, ccolor);
                break;
            case "firefly":
                this.draw_firefly(ctx, num, x, y, ccolor);
                break;
            case "sun_moon":
                this.draw_sun_moon(ctx, num, x, y, loc, ccolor);
                break;
            case "sudokuetc":
                this.draw_sudokuetc(ctx, num, x, y, ccolor);
                break;
            case "polyomino":
                this.draw_polyomino(ctx, num, x, y, ccolor);
                break;
            // case "pencils":
            //     this.draw_pencils(ctx, num, x, y);
            //     break;
        }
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
                this.style.circle(ctx, 10);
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

    draw_degital(ctx, num, x, y, ccolor) {
        this.style.circle(ctx, 2, ccolor);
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
                arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[1] === 1) {
                w1 = -(z1 + z2);
                w2 = -2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[2] === 1) {
                w1 = z1 + z2;
                w2 = -2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[3] === 1) {
                w1 = z1;
                w2 = 0;
                ctx.beginPath();
                arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[4] === 1) {
                w1 = -(z1 + z2);
                w2 = 2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[5] === 1) {
                w1 = z1 + z2;
                w2 = 2 * z1;
                ctx.beginPath();
                arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
                ctx.fill();
            }
            if (num[6] === 1) {
                w1 = z1;
                w2 = 2 * (z1 + z2);
                ctx.beginPath();
                arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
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
        arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = -(z1 + z2);
        w2 = -2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1 + z2;
        w2 = -2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y - 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1;
        w2 = 0;
        ctx.beginPath();
        arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = -(z1 + z2);
        w2 = 2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1 + z2;
        w2 = 2 * z1;
        ctx.beginPath();
        arrow(ctx, x + w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + 2 * z2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();
        w1 = z1;
        w2 = 2 * (z1 + z2);
        ctx.beginPath();
        arrow(ctx, x - w1 * this.size, y + w2 * this.size, x + w1 * this.size, y + w2 * this.size, [w3 * this.size, w4 * this.size, -w3 * this.size, w4 * this.size]);
        ctx.stroke();
        ctx.fill();

        //contents
        this.draw_degital(ctx, num, x, y, ccolor);
    }

    draw_pills(ctx, num, x, y) {
        var r = 0.15;
        ctx.fillStyle = Color.GREY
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
        if (num > 0 && num <= 6) {
            th = this.rotate_theta((num - 1) * 60 - 150);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th), [0, w1 * this.size, r1 * this.size, w1 * this.size, r2 * this.size, w2 * this.size, r3 * this.size, w3 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowGP_C(ctx, num, x, y) {
        if (num > 0 && num <= 6) {
            var th = this.rotate_theta((num - 1) * 60 - 150);
            this.draw_circle(ctx, x, y, 0.35);
            this.draw_arrowGP(ctx, num, x + 0.5 * this.size * Math.cos(th), y + 0.5 * this.size * Math.sin(th));
        }
    }

    draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri) {
        var th;
        if (num > 0 && num <= 8) {
            th = this.rotate_theta((num - 1) * 45 - 180);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowcross(ctx, num, x, y) {
        var w1 = 0.025;
        var w2 = 0.12;
        var len1 = 0.5 * w1; //nemoto
        var len2 = 0.45; //tip
        var ri = -0.18;
        var th;
        for (var i = 0; i < 4; i++) {
            if (num[i] === 1) {
                th = this.rotate_theta(i * 90 - 180);
                ctx.beginPath();
                arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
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
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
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
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowfouredge(ctx, num, x, y) {
        var len1 = 0.5; //nemoto
        var len2 = 0.5;
        var t1 = 0.00;
        var t2 = 0.50;
        var w1 = 0.02;
        var w2 = 0.07;
        var ri = 0.42;
        var th1, th2;
        for (var i = 0; i < 4; i++) {
            if (num[i] === 1) {
                th1 = this.rotate_theta(225 + 90 * i);
                th2 = this.rotate_theta(90 * i);
                ctx.beginPath();
                arrow(ctx, x + len1 * this.size * Math.cos(th1 + Math.PI * t1) + 0.1 * this.size * Math.cos(th2), y + len1 * this.size * Math.sin(th1 + Math.PI * t1) + 0.1 * this.size * Math.sin(th2), x + len2 * this.size * Math.cos(th1 + Math.PI * t2) - 0.05 * this.size * Math.cos(th2), y + len2 * this.size * Math.sin(th1 + Math.PI * t2) - 0.05 * this.size * Math.sin(th2), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                ctx.fill();
                ctx.stroke();
            }
        }
        for (var i = 4; i < 8; i++) {
            if (num[i] === 1) {
                th1 = this.rotate_theta(225 + 90 * i);
                th2 = this.rotate_theta(90 * i);
                ctx.beginPath();
                arrow(ctx, x + len2 * this.size * Math.cos(th1 + Math.PI * t2) - 0.1 * this.size * Math.cos(th2), y + len2 * this.size * Math.sin(th1 + Math.PI * t2) - 0.1 * this.size * Math.sin(th2), x + len1 * this.size * Math.cos(th1 + Math.PI * t1) + 0.05 * this.size * Math.cos(th2), y + len1 * this.size * Math.sin(th1 + Math.PI * t1) + 0.05 * this.size * Math.sin(th2), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
                ctx.fill();
                ctx.stroke();
            }
        }
    }

    draw_star(ctx, num, x, y, loc, ccolor) {
        if (parseInt(loc % 2) === 0) { // Even numbers are octa shape, odd numbers are square shape
            var r1 = 0.5;
            var r = 0.5;
        } else {
            var r = 0.3;
            var r1 = 0.25;
        }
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
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_x(ctx, x, y, r)
                break;
        }
    }

    draw_firefly(ctx, num, x, y, ccolor) {
        var r1 = 0.25,
            r2 = 0.09;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        const thMap = {1: -90, 2: 90, 3: -45, 4: 45, 5: -225, 6: 225, 7: 135, 8: 180, 9: 0};
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
            case 6:
            case 7:
            case 8:
            case 9:
                var th = this.rotate_theta(thMap[num]);
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
            case 0:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                break;
        }
    }

    draw_sun_moon(ctx, num, x, y, loc, ccolor) {
        if (this.point[loc].surround.length === 4) {
            var r1 = 0.24,
                r2 = 0.22,
                alp1 = 0.4,
                alp2 = 0.5,
                alp3 = 0.6;
        } else {
            var r1 = 0.45,
                r2 = 0.43,
                alp1 = 0.6,
                alp2 = 0.7,
                alp3 = 0.8;
        }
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
                this.style.font(ctx, alp1 * this.size.toString(10), 10);
                text(ctx, "💡", x, y, alp2 * this.size, this.size * alp3);
                break;
            case 4:
                this.style.font(ctx, alp1 * this.size.toString(10), 10);
                text(ctx, "💣", x, y, alp2 * this.size, this.size * alp3);
                break;
        }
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

    draw_battleship() { throw new TypeError("not drawn on this board"); }

    draw_battleship_tip() { throw new TypeError("not drawn on this board"); }

    draw_compass() { throw new TypeError("not drawn on this board"); }

    draw_kakuro() { throw new TypeError("not drawn on this board"); }

    draw_polyhex() { throw new TypeError("not drawn on this board"); }

    draw_tri() { throw new TypeError("not drawn on this board"); }
}

class Glyphs_tetrakis_square extends Glyphs_truncated_square {
    draw_star(ctx, num, x, y, loc, ccolor) {
        var r1 = 0.25;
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
            case 0:
                var r = 0.25;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_x(ctx, x, y, r)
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
            case 5:
            case 6:
            case 7:
            case 8:
                var th = this.rotate_theta((num - 1) * 45 - 180);
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
            case 9:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                break;
        }
    }

    draw_sun_moon(ctx, num, x, y, loc, ccolor) {
        var r1 = 0.22,
            r2 = 0.20;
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
                this.style.font(ctx, 0.4 * this.size.toString(10), 10);
                text(ctx, "💡", x, y, 0.5 * this.size, this.size * 0.6);
                break;
            case 4:
                this.style.font(ctx, 0.4 * this.size.toString(10), 10);
                text(ctx, "💣", x, y, 0.5 * this.size, this.size * 0.6);
                break;
        }
    }
}

class Glyphs_snub_square extends Glyphs_truncated_square {
    draw_star(ctx, num, x, y, loc, ccolor) {
        if (this.point[loc].surround.length === 3) {
            var r1 = 0.2;
            var r = 0.2;
        } else {
            var r1 = 0.4;
            var r = 0.4;
        }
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
            case 0:
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_x(ctx, x, y, r)
                break;
        }
    }

    draw_firefly(ctx, num, x, y, ccolor) {
        var r1 = 0.25,
            r2 = 0.09;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        const thMap = {1: -90, 2: 90, 3: -30, 4: 60, 5: 150, 6: 240, 7: 210, 8: 180, 9: 0, 0: 30};
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
            case 6:
            case 7:
            case 8:
            case 9:
            case 0:
                var th = this.rotate_theta(thMap[num]);
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
        }
    }

    draw_sun_moon(ctx, num, x, y, loc, ccolor) {
        if (this.point[loc].surround.length === 3) {
            var r1 = 0.26,
                r2 = 0.24,
                alp1 = 0.4,
                alp2 = 0.5,
                alp3 = 0.6;
        } else {
            var r1 = 0.36,
                r2 = 0.34,
                alp1 = 0.5,
                alp2 = 0.6,
                alp3 = 0.7;
        }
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
                this.style.font(ctx, alp1 * this.size.toString(10), 10);
                text(ctx, "💡", x, y, alp2 * this.size, this.size * alp3);
                break;
            case 4:
                this.style.font(ctx, alp1 * this.size.toString(10), 10);
                text(ctx, "💣", x, y, alp2 * this.size, this.size * alp3);
                break;
        }
    }
}

class Glyphs_cairo_pentagonal extends Glyphs_truncated_square {
    draw_star(ctx, num, x, y, loc, ccolor) {
        var r1 = 0.4
        var r2 = 0.382 * r1;
        var r = 0.4;
        switch (num) {
            case 1:
                ctx.fillStyle = ccolor || Color.WHITE;
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_star0(ctx, x, y + 0.03 * this.size, r1, r2, 5);
                break;
            case 0:
                ctx.setLineDash([]);
                ctx.lineCap = "butt";
                ctx.strokeStyle = ccolor || Color.BLACK;
                ctx.lineWidth = 1;
                this.draw_x(ctx, x, y, r)
                break;
        }
    }

    draw_firefly(ctx, num, x, y, ccolor) {
        var r1 = 0.25,
            r2 = 0.09;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        const thMap = {1: -90, 2: 90, 3: -30, 4: 60, 5: 150, 6: 240, 7: 210, 8: 180, 9: 0, 0: 30};
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
            case 6:
            case 7:
            case 8:
            case 9:
            case 0:
                var th = this.rotate_theta(thMap[num]);
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
        }
    }
}

class Glyphs_iso extends Glyphs_truncated_square {
    draw_cross(ctx, num, x, y) {
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                var th = this.rotate_theta(i * 60 - 150);
                ctx.beginPath();
                ctx.moveTo(x + ctx.lineWidth * 0.3 * Math.cos(th), y + ctx.lineWidth * 0.3 * Math.sin(th));
                ctx.lineTo(x - 0.5 * this.size * Math.cos(th), y - 0.5 * this.size * Math.sin(th));
                ctx.stroke();
            }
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
            case 5:
            case 6:
                ctx.beginPath();
                th = this.rotate_theta((num - 1) * 60 + 75);
                ctx.moveTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 210);
                ctx.lineTo(x + len * this.size * Math.cos(th), y + len * this.size * Math.sin(th));
                th = this.rotate_theta((num - 1) * 60 + 345);
                ctx.lineTo(x + len * Math.sqrt(2) * this.size * Math.cos(th), y + len * Math.sqrt(2) * this.size * Math.sin(th));
                ctx.fill();
                ctx.stroke();
                break;
        }
    }

    draw_arrow(ctx, num, x, y, len1, len2, w1, w2, ri) {
        var th;
        if (num > 0 && num <= 6) {
            th = this.rotate_theta((num - 1) * 60 - 150);
            ctx.beginPath();
            arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
            ctx.fill();
            ctx.stroke();
        }
    }

    draw_arrowcross(ctx, num, x, y) {
        var w1 = 0.025;
        var w2 = 0.12;
        var len1 = 0.5 * w1; //nemoto
        var len2 = 0.45; //tip
        var ri = -0.18;
        var th;
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                th = this.rotate_theta(i * 60 - 150);
                ctx.beginPath();
                arrow(ctx, x - len1 * this.size * Math.cos(th), y - len1 * this.size * Math.sin(th), x + len2 * this.size * Math.cos(th), y + len2 * this.size * Math.sin(th), [0, w1 * this.size, ri * this.size, w1 * this.size, ri * this.size, w2 * this.size]);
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
        for (var i = 0; i < 6; i++) {
            if (num[i] === 1) {
                this.draw_arrow(ctx, i + 1, x, y, len1, len2, w1, w2, ri);
            }
        }
    }

    draw_star(ctx, num, x, y, loc, ccolor) {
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

    draw_firefly(ctx, num, x, y, ccolor) {
        var r1 = 0.36,
            r2 = 0.09;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        const thMap = {1: -90, 2: 90, 3: -30, 4: 30, 5: -210, 6: 210, 7: 150};
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
            case 6:
            case 7:
                var th = this.rotate_theta(thMap[num]);
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
            case 8:
                this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                break;
        }
    }

    draw_sun_moon(ctx, num, x, y, loc, ccolor) {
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
                this.style.font(ctx, 0.5 * this.size.toString(10), 10);
                text(ctx, "💡", x, y, 0.6 * this.size, this.size * 0.7);
                break;
            case 4:
                this.style.font(ctx, 0.5 * this.size.toString(10), 10);
                text(ctx, "💣", x, y, 0.6 * this.size, this.size * 0.7);
                break;
        }
    }
}

class Glyphs_rhombitrihexagonal extends Glyphs_snub_square {

}

class Glyphs_deltoidal_trihexagonal extends Glyphs_snub_square {
    draw_firefly(ctx, num, x, y, ccolor) {
        var r1 = 0.25,
            r2 = 0.09;
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        const thMap = {1: -90, 2: 90, 3: -30, 4: 60, 5: 150, 6: 240, 7: 210, 8: 180, 9: 0, 0: 30};
        switch (num) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
            case 6:
            case 7:
            case 8:
            case 9:
            case 0:
                var th = this.rotate_theta(thMap[num]);
                this.this.style.circle(ctx, 1, ccolor);
                this.draw_circle(ctx, x, y, r1);
                ctx.fillStyle = Color.BLACK;
                ctx.strokeStyle = Color.TRANSPARENTBLACK;
                ctx.lineWidth = 2;
                this.draw_circle(ctx, x - r1 * this.size * Math.cos(th), y - r1 * this.size * Math.sin(th), r2);
                break;
        }
    }
}

class Glyphs_penrose_P3 extends Glyphs_truncated_square {

}

/** Glyph class by board type; boards not listed draw as the square board does. */
export const BOARD_GLYPHS = { hex: Glyphs_hex, tri: Glyphs_tri, pyramid: Glyphs_pyramid, truncated_square: Glyphs_truncated_square, tetrakis_square: Glyphs_tetrakis_square, snub_square: Glyphs_snub_square, cairo_pentagonal: Glyphs_cairo_pentagonal, iso: Glyphs_iso, rhombitrihexagonal: Glyphs_rhombitrihexagonal, deltoidal_trihexagonal: Glyphs_deltoidal_trihexagonal, penrose_P3: Glyphs_penrose_P3 };
