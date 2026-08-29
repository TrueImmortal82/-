const { app, BrowserWindow, Menu, ipcMain, dialog } = require("electron");
const path = require("path");

let mainWindow = null;

function createApplicationMenu(win) {
  const isMac = process.platform === "darwin";

  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    {
      label: "Игра",
      submenu: [
        {
          label: "В лобби / Перезапустить",
          accelerator: "CmdOrCtrl+N",
          click: () => {
            if (win) {
              win.webContents.executeJavaScript("localStorage.removeItem('aris_city_save'); window.location.reload();");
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
        { type: "separator" },
        { label: "Инструменты разработчика", role: "toggleDevTools" },
      ],
    },
    {
      label: "Справка",
      submenu: [
        {
          label: "О игре «Город возможностей»",
          click: () => {
            dialog.showMessageBox(win, {
              type: "info",
              title: "О программе",
              message: "Город возможностей v1.0.0",
              detail:
                "Финансовая настольная игра-тренинг с ИИ-ведущим Арис, пассивным доходом, подушкой безопасности и персональными финансовыми архетипами.\n\nРазработано для настольной и групповой психологической практики.",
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
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 680,
    center: true,
    title: "Город возможностей — Финансовая игра-тренинг",
    backgroundColor: "#0b0f16",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  createApplicationMenu(mainWindow);

  const startUrl = process.env.ELECTRON_START_URL;
  if (startUrl) {
    mainWindow.loadURL(startUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Window control IPC handlers
ipcMain.on("app-close", () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.on("app-minimize", () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on("app-maximize", () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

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
