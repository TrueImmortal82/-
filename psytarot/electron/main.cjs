const { app, BrowserWindow, Menu, dialog } = require("electron");
const path = require("path");

let mainWindow = null;

function createApplicationMenu(win) {
  const isMac = process.platform === "darwin";

  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    {
      label: "Расклады",
      submenu: [
        {
          label: "Перезапустить сессию",
          accelerator: "CmdOrCtrl+N",
          click: () => {
            if (win) {
              win.webContents.executeJavaScript("window.location.reload();");
            }
          },
        },
        { type: "separator" },
        {
          label: "Выход",
          accelerator: isMac ? "Cmd+Q" : "Alt+F4",
          click: () => app.quit(),
        },
      ],
    },
    {
      label: "Вид",
      submenu: [
        { label: "Перезагрузить страницу", role: "reload" },
        { label: "Принудительная перезагрузка", role: "forceReload" },
        { type: "separator" },
        { label: "Полноэкранный режим", role: "togglefullscreen" },
        { type: "separator" },
        { label: "Увеличить масштаб", role: "zoomIn" },
        { label: "Уменьшить масштаб", role: "zoomOut" },
        { label: "Сбросить масштаб", role: "resetZoom" },
      ],
    },
    {
      label: "Справка",
      submenu: [
        {
          label: "О PsyTarot & MAC Studio",
          click: () => {
            dialog.showMessageBox(win, {
              type: "info",
              title: "О программе",
              message: "PsyTarot & MAC Studio v1.0.0",
              detail:
                "Профессиональное приложение для психологических раскладов Таро (78 карт), Метафорических ассоциативных карт (МАК), глубинного интегративного синтеза и терапевтической практики.",
              buttons: ["Закрыть"],
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: "#08070d",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  createApplicationMenu(mainWindow);

  const startUrl =
    process.env.ELECTRON_START_URL ||
    `file://${path.join(__dirname, "../dist/index.html")}`;

  mainWindow.loadURL(startUrl);

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
