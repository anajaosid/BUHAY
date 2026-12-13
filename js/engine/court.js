import { $ } from "../ui/dom.js";
import { apply } from "../systems/ledger.js";
// A short skill break. Gravity in canvas pixels per 60 Hz step; independent of monitor refresh rate.
export function startCourt(a) {
  let t = a.court;
  if (!t || t.day !== a.s.day)
    t = a.court = { made: 0, tries: 0, day: a.s.day };
  t.canvas = $("#court");
  t.pen = t.canvas.getContext("2d");
  t.pen.imageSmoothingEnabled = false;
  t.fly = null;
  t.paint = () => {
    let { canvas, pen: g } = t;
    if (!canvas.isConnected) return;
    g.drawImage(a.stage.img.court, 0, 18, 640, 293, 0, 0, 480, 220);
    g.fillStyle = "#22203c";
    g.fillRect(48, 130, 69, 4);
    g.drawImage(a.stage.img.actors, 0, 0, 48, 88, 48, 110, 48, 88);
    let ang = (Number($("#aim").value) * Math.PI) / 180,
      power = Number($("#power").value) / 9;
    t.base = {
      x: 92,
      y: 132,
      vx: Math.cos(ang) * power,
      vy: -Math.sin(ang) * power,
    };
    let ball = t.fly || t.base;
    if (!t.fly && t.tries < 5)
      for (let f = 1; f < 28; f += 3) {
        g.fillStyle = "#ffeeca";
        g.fillRect(
          ball.x + f * ball.vx,
          ball.y + f * ball.vy + 0.1 * f * f,
          3,
          3,
        );
      }
    g.drawImage(
      a.stage.img.court,
      402,
      250,
      27,
      27,
      Math.round(ball.x) - 9,
      Math.round(ball.y) - 9,
      18,
      18,
    );
    $("#score").textContent =
      t.made + " baskets · " + t.tries + " / 5 attempts";
    $("#shootbtn").disabled = !!t.fly || t.tries === 5;
  };
  document.querySelector('[data-do="shoot"]').id = "shootbtn";
  $("#aim").oninput = $("#power").oninput = t.paint;
  t.paint();
}
export function shoot(a, save) {
  let t = a.court;
  if (!t || t.fly || t.tries >= 5) return;
  if (!a.s.daily.hoops) {
    apply(a.s, { minutes: 25, tired: 7, stress: -4 }, "Half court");
    a.s.daily.hoops = 1;
    save();
  }
  t.tries++;
  let ball = (t.fly = { ...t.base });
  let hit = false,
    bounced = false;
  let start = performance.now();
  function frame(now) {
    if (!t.canvas.isConnected || t.fly !== ball) return;
    let f = (now - start) * 0.06;
    const { x, y, vx, vy } = t.base,
      prev = ball.y;
    ball.x = x + f * vx;
    ball.y = y + f * vy + 0.1 * f * f;
    if (ball.x > 406 && ball.y < 66 && ball.y > 6) {
      ball.x = 812 - ball.x;
      if (!bounced) {
        a.sound.fx("bounce");
        bounced = true;
      }
    }
    if (!hit && prev < 66 && ball.y >= 66 && ball.x >= 361 && ball.x <= 390) {
      hit = true;
      t.made++;
      a.sound.fx("award");
      if (t.made >= 3) {
        a.s.flags.baskets = true;
        save();
      }
    }
    if (ball.y > 216 || ball.x > 510 || f > 176) {
      t.fly = null;
      a.sound.fx("bounce");
      $("#shotresult").textContent =
        (hit ? "Pasok!" : ball.x < 361 ? "Short!" : "Try a softer shot.") +
        (t.tries === 5 ? " · Full time" : "");
      t.paint();
      return;
    }
    t.paint();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
