(function () {
  "use strict";

  var APP_ID = "org.jackverse.store";
  var BASE_URL = "https://jackverse.altervista.org";
  var CURRENT_VERSION = "2.0.3";
  var packages = [];
  var fallbackPackages = window.JACKVERSE_CATALOG || [];
  var installed = [];
  var abi = "hf";
  var busy = false;
  var cards = [];
  var cardIndex = 0;

  var icons = {
    download:
      "<svg class='icon' viewBox='0 0 24 24'>" +
      "<path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'></path>" +
      "<polyline points='7 10 12 15 17 10'></polyline>" +
      "<line x1='12' y1='15' x2='12' y2='3'></line></svg>",
    progress:
      "<svg class='icon' viewBox='0 0 24 24'>" +
      "<path d='M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8'></path>" +
      "<path d='M21 3v5h-5'></path>" +
      "<path d='M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16'></path>" +
      "<path d='M3 21v-5h5'></path></svg>",
    remove:
      "<svg class='icon' viewBox='0 0 24 24'>" +
      "<line x1='18' y1='6' x2='6' y2='18'></line>" +
      "<line x1='6' y1='6' x2='18' y2='18'></line></svg>"
  };

  window.onerror = function () {
    busy = false;
    var connection = document.getElementById("connection");
    if (connection) connection.textContent = "Operazione interrotta. Riprova.";
    return true;
  };

  function configureChrome() {
    try {
      var systemMenu = {
        clientParams: {
          profile: {
            name: "default",
            items: [
              {
                id: "JACKVERSE_REFRESH",
                state: "enabled",
                handling: "notifyApp",
                label: "Aggiorna catalogo",
                position: 0
              },
              {
                id: "JACKVERSE_UPDATE",
                state: "enabled",
                handling: "notifyApp",
                label: "Aggiorna applicazione",
                position: 1
              }
            ],
            selectionMode: "none",
            closeOnUse: true
          }
        }
      };

      if (window.kindle.chrome &&
          window.kindle.chrome.isDecanterChromeEnabled) {
        var chrome = {
          appId: APP_ID,
          topNavBar: {
            template: "title",
            title: "JackVerse",
            buttons: [
              { id: "KPP_MORE", state: "enabled", handling: "system" },
              { id: "KPP_CLOSE", state: "enabled", handling: "system" }
            ]
          },
          systemMenu: systemMenu
        };
        window.kindle.messaging.sendMessage(
          "com.lab126.chromebar",
          "configureChrome",
          chrome
        );
      } else {
        var pillow = {
          appId: APP_ID,
          searchBar: {
            clientParams: {
              profile: {
                name: "default",
                buttons: [
                  { id: "menu", state: "enabled", handling: "system" }
                ]
              }
            }
          },
          systemMenu: systemMenu
        };
        window.kindle.messaging.sendMessage(
          "com.lab126.pillow",
          "configureChrome",
          pillow
        );
      }
    } catch (ignore) {}
  }

  if (window.kindle && window.kindle.appmgr) {
    window.kindle.appmgr.ongo = configureChrome;
    try {
      window.kindle.messaging.receiveMessage(
        "systemMenuItemSelected",
        function (eventType, id) {
          if (id === "JACKVERSE_REFRESH") loadCatalog();
          if (id === "JACKVERSE_UPDATE") checkForAppUpdate();
        }
      );
    } catch (ignore) {}
    setTimeout(configureChrome, 100);
  }

  function contains(list, value) {
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] === value) return true;
    }
    return false;
  }

  function packageSupported(item) {
    return !item.ABI || contains(item.ABI, abi);
  }

  function makeText(tag, className, value) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  }

  function goToCard(index) {
    if (!cards.length) return;
    cardIndex = Math.max(0, Math.min(cards.length - 1, index));
    window.scrollTo(0, cards[cardIndex].offsetTop - 10);
    document.location.hash = cards[cardIndex].id;
  }

  window.addEventListener("mousewheel", function (event) {
    if (event.preventDefault) event.preventDefault();
    if (event.wheelDeltaY > 0) goToCard(cardIndex - 1);
    if (event.wheelDeltaY < 0) goToCard(cardIndex + 1);
    return false;
  }, false);

  function render() {
    var container = document.getElementById("packages");
    container.innerHTML = "";

    for (var i = 0; i < packages.length; i += 1) {
      var item = packages[i];
      if (!packageSupported(item)) continue;

      var card = document.createElement("article");
      var header = document.createElement("div");
      var titleBox = document.createElement("div");
      var button = document.createElement("button");
      var present = contains(installed, item.id);
      var tags = item.tags || [];

      card.className = "card";
      card.id = item.id;
      header.className = "header";
      titleBox.className = "title-box";

      for (var j = 0; j < tags.length; j += 1) {
        titleBox.appendChild(makeText("span", "tag", tags[j]));
      }

      titleBox.appendChild(makeText("h2", "title", item.name));
      titleBox.appendChild(
        makeText(
          "p",
          "author",
          "di " + item.author + " · versione " + item.version
        )
      );
      header.appendChild(titleBox);

      button.className = "install-button";
      button.setAttribute("data-id", item.id);
      button.setAttribute("data-installed", present ? "yes" : "no");
      button.innerHTML = present ?
        icons.remove + " Rimuovi pacchetto" :
        icons.download + " Installa pacchetto";
      button.onclick = operate;

      card.appendChild(header);
      card.appendChild(makeText("p", "description", item.description));
      card.appendChild(button);
      container.appendChild(card);
    }

    cards = [];
    var renderedCards = document.getElementsByClassName("card");
    for (var k = 0; k < renderedCards.length; k += 1) {
      cards.push(renderedCards[k]);
    }
    goToCard(cardIndex);
  }

  function sendCommand(command) {
    var kindleApi = window.kindle ||
      (window.top && window.top.kindle);
    if (!kindleApi || !kindleApi.messaging) {
      throw new Error("Messaggistica Kindle non disponibile");
    }
    kindleApi.messaging.sendStringMessage(
      "com.kindlemodding.utild",
      "runCMD",
      command
    );
  }

  function checkForAppUpdate() {
    var connection = document.getElementById("connection");
    var request = new XMLHttpRequest();
    connection.textContent = "Controllo aggiornamenti di JackVerse…";
    request.open(
      "GET",
      BASE_URL + "/updates/version.txt?t=" + new Date().getTime(),
      true
    );
    request.onreadystatechange = function () {
      var remoteVersion;
      if (request.readyState !== 4) return;
      if (request.status !== 200) {
        connection.textContent = "Servizio aggiornamenti non raggiungibile.";
        return;
      }
      remoteVersion = String(request.responseText || "")
        .replace(/\s/g, "");
      if (!remoteVersion) {
        connection.textContent = "Versione online non valida.";
        return;
      }
      if (remoteVersion === CURRENT_VERSION) {
        connection.textContent =
          "JackVerse " + CURRENT_VERSION + " è già aggiornato.";
        return;
      }
      connection.textContent =
        "Aggiornamento " + remoteVersion + " in download…";
      try {
        sendCommand(
          "nohup /var/local/mesquite/JackVerse/bin/jackupdate " +
          ">/dev/null 2>&1 &"
        );
      } catch (ignore) {
        connection.textContent =
          "Impossibile avviare l’aggiornamento.";
      }
    };
    request.send();
  }

  function rememberState() {
    try {
      window.localStorage.setItem(
        "jackverse-installed",
        JSON.stringify(installed)
      );
    } catch (ignore) {}
  }

  function restoreState() {
    try {
      var saved = JSON.parse(
        window.localStorage.getItem("jackverse-installed") || "[]"
      );
      if (saved && typeof saved.length === "number") installed = saved;
    } catch (ignore) {
      installed = [];
    }
  }

  function operate() {
    if (busy) return;
    busy = true;

    var button = this;
    var id = button.getAttribute("data-id");
    var removing = button.getAttribute("data-installed") === "yes";
    var action = removing ? "-r" : "-i";

    button.disabled = true;
    button.innerHTML = icons.progress +
      (removing ? " Rimozione in corso…" : " Installazione in corso…");

    try {
      sendCommand(
        "/var/local/mesquite/JackVerse/bin/jackpm " + action + " " + id
      );
    } catch (ignore) {
      busy = false;
      button.disabled = false;
      button.innerHTML = icons.remove + " Errore: riapri JackVerse";
      return;
    }

    document.getElementById("connection").textContent = removing ?
      "Rimozione avviata…" :
      "Installazione avviata: attendi senza chiudere…";

    setTimeout(function () {
      var nextInstalled = [];
      var i;
      if (removing) {
        for (i = 0; i < installed.length; i += 1) {
          if (installed[i] !== id) nextInstalled.push(installed[i]);
        }
        installed = nextInstalled;
      } else if (!contains(installed, id)) {
        installed.push(id);
      }

      rememberState();
      busy = false;
      document.getElementById("connection").textContent =
        "Operazione inviata alla Libreria Kindle.";
      render();
    }, 12000);
  }

  function loadCatalog() {
    var connection = document.getElementById("connection");
    connection.textContent = "Connessione al catalogo…";
    var request = new XMLHttpRequest();
    request.open(
      "GET",
      BASE_URL + "/registry.json?t=" + new Date().getTime(),
      true
    );
    request.onreadystatechange = function () {
      if (request.readyState !== 4) return;
      if (request.status !== 200) {
        packages = fallbackPackages;
        connection.textContent = packages.length ?
          packages.length + " applicazioni disponibili (catalogo locale)" :
          "Catalogo non raggiungibile";
        render();
        return;
      }

      try {
        packages = JSON.parse(request.responseText);
        cardIndex = 0;
        connection.textContent =
          packages.length + " applicazioni disponibili";
        render();
      } catch (ignore) {
        packages = fallbackPackages;
        connection.textContent = packages.length ?
          packages.length + " applicazioni disponibili (catalogo locale)" :
          "Catalogo non valido";
        render();
      }
    };
    request.send();
  }

  function start() {
    abi = "hf";
    restoreState();
    document.getElementById("abi").textContent = "Dispositivo Kindle";
    loadCatalog();
  }

  if (window.kindle && window.kindle.net) {
    window.kindle.net.ensureConnection("all", false, function (response) {
      if (String(response).indexOf("failure") === 0) {
        document.getElementById("connection").textContent =
          "Wi-Fi non disponibile";
        return;
      }
      start();
    });
  } else {
    start();
  }
}());
