/* BizBot IA : à intégrer avec <script src=".../widget.js" data-bot="ID" async></script> */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var botId = script.getAttribute("data-bot");
  if (!botId) return;
  var origin = new URL(script.src).origin;

  fetch(origin + "/api/bots/" + encodeURIComponent(botId))
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (bot) {
      if (!bot) return;
      var color = bot.color || "#4f46e5";

      var frame = document.createElement("iframe");
      frame.src = origin + "/embed/" + encodeURIComponent(botId);
      frame.title = "Assistant " + bot.name;
      frame.style.cssText =
        "position:fixed;bottom:88px;right:16px;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 120px));" +
        "border:none;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);z-index:2147483646;display:none;background:#fff;";

      var button = document.createElement("button");
      button.setAttribute("aria-label", "Ouvrir le chat");
      button.innerHTML =
        '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      button.style.cssText =
        "position:fixed;bottom:16px;right:16px;width:60px;height:60px;border-radius:50%;border:none;cursor:pointer;" +
        "background:" + color + ";box-shadow:0 6px 20px rgba(0,0,0,.25);z-index:2147483647;display:flex;align-items:center;justify-content:center;";

      var open = false;
      button.addEventListener("click", function () {
        open = !open;
        frame.style.display = open ? "block" : "none";
        button.setAttribute("aria-label", open ? "Fermer le chat" : "Ouvrir le chat");
      });

      document.body.appendChild(frame);
      document.body.appendChild(button);
    })
    .catch(function () {});
})();
