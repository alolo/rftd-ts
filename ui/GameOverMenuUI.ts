import * as Phaser from "phaser";
import { Capacitor, registerPlugin } from "@capacitor/core";
import type { MainScene } from "../main";
import { SaveSystem } from "../saveSystem";
import { createCurvedTitle } from "./CurvedTitle";

interface SaveFilePluginInterface {
  saveTextFile(options: {
    filename: string;
    content: string;
  }): Promise<{ saved: boolean; location: string; filename: string }>;
}

const SaveFile = registerPlugin<SaveFilePluginInterface>("SaveFile");

export class GameOverMenuUI {
  private scene: MainScene;
  private container: Phaser.GameObjects.Container | null = null;

  constructor(scene: MainScene) {
    this.scene = scene;
  }

  public show(isVictory: boolean) {
    if (this.container) return;
    this.container = this.scene.add.container(0, 0).setDepth(650);

    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    const clickBlocker = this.scene.add
      .zone(centerX, centerY, this.scene.scale.width, this.scene.scale.height)
      .setInteractive()
      .on(
        "pointerdown",
        (
          _p: Phaser.Input.Pointer,
          _lx: number,
          _ly: number,
          e: Phaser.Types.Input.EventData,
        ) => e.stopPropagation(),
      );

    const panelWidth = 530;
    const panelHeight = isVictory ? 530 : 380;
    const panelCorner = 60;
    const panelTexture = isVictory ? "woodPanelMenu" : "woodPanelMenuCracked";

    const panel = this.scene.add.nineslice(
      centerX,
      centerY,
      "ui_v2",
      panelTexture,
      panelWidth,
      panelHeight,
      panelCorner,
      panelCorner,
      panelCorner,
      panelCorner,
    );

    const banner = this.scene.add.image(
      centerX,
      centerY - panelHeight / 2 + 15,
      "ui_v2",
      "redBannerNice",
    );
    banner.setScale(1.1);

    const titleText = isVictory ? "Победа!" : "  Поражение...";
    const spread = isVictory ? 0.1 : 0.22;

    const title = createCurvedTitle(
      this.scene,
      centerX,
      centerY - panelHeight / 2 + 14,
      titleText,
      1600,
      spread,
      false,
      "36px",
      "#ffffff",
      "#000000",
      6,
    );

    const makeBtn = (
      x: number,
      y: number,
      frame: string,
      text: string,
      textColor: string,
      onClick: () => void,
    ) => {
      const btnCorner = 1;
      const img = this.scene.add.nineslice(
        0,
        0,
        "ui_v2",
        frame,
        310,
        70,
        btnCorner,
        btnCorner,
        btnCorner,
        btnCorner,
      );
      const label = this.scene.add
        .text(0, 0, text, {
          fontSize: "22px",
          color: textColor,
          fontStyle: "bold",
          stroke: "#000000",
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      const btn = this.scene.add.container(x, y, [img, label]);

      img
        .setInteractive({ useHandCursor: true })
        .on(
          "pointerdown",
          (
            _p: Phaser.Input.Pointer,
            _lx: number,
            _ly: number,
            e: Phaser.Types.Input.EventData,
          ) => {
            e.stopPropagation();
            this.scene.tweens.add({
              targets: btn,
              scale: 0.92,
              duration: 60,
              yoyo: true,
              onComplete: () => onClick(),
            });
          },
        )
        .on("pointerover", () => img.setTint(0xcccccc))
        .on("pointerout", () => img.clearTint());

      return btn;
    };

    this.container.add([clickBlocker, panel, banner, title]);

    if (isVictory) {
      this.createVictoryContent(centerX, centerY, makeBtn);
    } else {
      this.createDefeatContent(centerX, centerY, makeBtn);
    }
  }

  private createVictoryContent(
    centerX: number,
    centerY: number,
    makeBtn: (
      x: number,
      y: number,
      frame: string,
      text: string,
      textColor: string,
      onClick: () => void,
    ) => Phaser.GameObjects.Container,
  ) {
    const c = this.container!;
    const saveCode = localStorage.getItem("td_save_code") || "ОШИБКА";

    const tipSize = 32;
    const codeBox = this.scene.add.nineslice(
      centerX,
      centerY - 65,
      "ui",
      "hexagon_damaged_brown_dark.png",
      52,
      420,
      0,
      0,
      tipSize,
      tipSize,
    );
    codeBox.setAngle(90);

    if (this.scene.isMadnessMode) {
      const diff = this.scene.currentDifficultyLevel;
      const winBonus =
        diff === "easy" || diff === "normal" || diff === "hard" ? 3 : 2;
      const madnessBanner = this.scene.add
        .text(
          centerX,
          centerY - 142,
          `⚡ Режим Безумия пройден! (засчитано x${winBonus} побед)`,
          {
            fontSize: "17px",
            color: "#ff8a65",
            fontStyle: "bold",
            stroke: "#000000",
            strokeThickness: 4,
          },
        )
        .setOrigin(0.5);
      c.add(madnessBanner);
    }

    const codeLabel = this.scene.add
      .text(centerX, centerY - 105, "Ваш код сохранения:", {
        fontSize: "16px",
        color: "#ffea88",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const codeText = this.scene.add
      .text(centerX, centerY - 65, saveCode, {
        fontSize: "24px",
        color: "#00ffff",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => codeText.setColor("#ffff00"))
      .on("pointerout", () => codeText.setColor("#00ffff"))
      .on(
        "pointerdown",
        (
          _p: Phaser.Input.Pointer,
          _lx: number,
          _ly: number,
          e: Phaser.Types.Input.EventData,
        ) => {
          e.stopPropagation();
          navigator.clipboard
            .writeText(saveCode)
            .then(() =>
              this.scene.showNotification("Код скопирован в буфер обмена!"),
            )
            .catch(() => this.scene.showNotification("Ошибка копирования"));
        },
      );

    const copyHint = this.scene.add
      .text(centerX, centerY - 28, "(нажмите на код, чтобы скопировать)", {
        fontSize: "15px",
        color: "#ffffffff",
        fontStyle: "italic",
      })
      .setOrigin(0.5);

    const btnSaveTxt = makeBtn(
      centerX,
      centerY + 45,
      "greenButton",
      "Скачать сохранение",
      "#ffffff",
      () => this.downloadSaveFile(),
    );

    const btnRestart = makeBtn(
      centerX,
      centerY + 125,
      "blueButton",
      "Начать заново",
      "#ffffff",
      () => this.scene.restartGame(),
    );

    c.add([codeBox, codeLabel, codeText, copyHint, btnSaveTxt, btnRestart]);
  }

  private createDefeatContent(
    centerX: number,
    centerY: number,
    makeBtn: (
      x: number,
      y: number,
      frame: string,
      text: string,
      textColor: string,
      onClick: () => void,
    ) => Phaser.GameObjects.Container,
  ) {
    const c = this.container!;

    const defeatSubtitle = this.scene.add
      .text(
        centerX,
        centerY - 20,
        "Оборона пала...\nПопробуйте другую тактику!",
        {
          fontSize: "24px",
          fontStyle: "bold",
          color: "#fff5ea",
          align: "center",
          lineSpacing: 10,
          stroke: "#000000",
          strokeThickness: 5,
        },
      )
      .setOrigin(0.5);

    const btnRestart = makeBtn(
      centerX,
      centerY + 95,
      "redButton",
      "Начать заново",
      "#ffffff",
      () => this.scene.restartGame(),
    );

    c.add([defeatSubtitle, btnRestart]);
  }

  private async downloadSaveFile() {
    const meta = this.scene.metaProgress;
    if (!meta) return;

    const reportContent = meta.generateSaveReport();

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const timestamp = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
    const safeNick =
      SaveSystem.nickname.replace(/[^a-zA-Z0-9._-]/g, "_") || "player";
    const filename = `TDSave_${safeNick}_${timestamp}.txt`;

    // Нативный Android / iOS (Capacitor)
    if (Capacitor.isNativePlatform()) {
      try {
        const res = await SaveFile.saveTextFile({
          filename,
          content: reportContent,
        });
        if (res?.saved) {
          this.scene.showNotification(
            res.location === "Downloads"
              ? "Файл успешно сохранен в Загрузки!"
              : "Файл успешно сохранен!",
          );
          return;
        }
      } catch (err) {
        console.warn("[SaveFile] native save failed:", err);
      }
    }

    // Мобильный браузер: Web Share API с файлом
    const blob = new Blob([reportContent], {
      type: "text/plain;charset=utf-8",
    });
    const isTouchDevice = !this.scene.sys.game.device.os.desktop;
    if (
      isTouchDevice &&
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        const file = new File([blob], filename, { type: "text/plain" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title: filename, files: [file] });
          this.scene.showNotification("Файл успешно сохранен!");
          return;
        }
      } catch (err: any) {
        if (err?.name === "AbortError") return;
      }
    }

    // Десктоп / Electron / fallback браузера
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => window.URL.revokeObjectURL(url), 1000);

    this.scene.showNotification("Файл успешно сохранен!");
  }
}
