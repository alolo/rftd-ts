import * as Phaser from "phaser";
import type { MainScene } from "../main";
import type { Difficulty } from "../meta";
import { SaveSystem } from "../saveSystem";
import { attachTooltipWithAction, hideTooltip } from "../tooltip";

export class MainMenu {
  private scene: MainScene;
  private container!: Phaser.GameObjects.Container;
  private difficultyMenuContainer!: Phaser.GameObjects.Container;
  private isMadnessMode: boolean = false;

  constructor(scene: MainScene) {
    this.scene = scene;
    this.createUI();
    this.createDifficultyMenu();
  }

  public get isDifficultyOpen(): boolean {
    return this.difficultyMenuContainer.visible;
  }

  public closeDifficultyMenu() {
    hideTooltip();
    this.difficultyMenuContainer.setVisible(false);
    this.container.setVisible(true);
  }

  // Генератор изогнутого текста
  private createCurvedTitle(
    x: number,
    y: number,
    text: string,
    radius: number = 3000, // Радиус по умолчанию
    angleSpread: number = 0.2, // Раскидистость по умолчанию
    isRainbow: boolean = false, // Прогиб вниз по умолчанию
    fontSize: string = "54px",
    textColor: string = "#ffffff",
    strokeColor: string = "#000000",
    strokeThickness: number = 0,
  ) {
    const container = this.scene.add.container(x, y);
    const chars = text.split("");

    const startAngle = -angleSpread / 2;
    const angleStep = angleSpread / (chars.length - 1);

    for (let i = 0; i < chars.length; i++) {
      const angle = startAngle + i * angleStep;

      const charX = Math.sin(angle) * radius;
      let charY = Math.cos(angle) * radius - radius;

      if (isRainbow) {
        charY = -charY;
      }

      const finalThickness =
        strokeThickness > 0 ? strokeThickness : parseInt(fontSize) > 40 ? 6 : 4;

      const letter = this.scene.add
        .text(charX, charY, chars[i], {
          fontSize: fontSize,
          color: textColor,
          fontStyle: "bold",
          stroke: strokeColor,
          strokeThickness: finalThickness,
        })
        .setOrigin(0.5);

      letter.setRotation(isRainbow ? angle : -angle);

      container.add(letter);
    }

    return container;
  }

  // --- УНИВЕРСАЛЬНЫЙ СОЗДАТЕЛЬ КРАСИВЫХ КНОПОК ---
  private createButton(
    x: number,
    y: number,
    frame: string,
    text: string,
    width: number,
    height: number,
    fontSize: string,
    textColor: string,
    onClick: () => void,
  ) {
    // 1. Создаем картинку из атласа
    const corner = 1;
    const img = this.scene.add.nineslice(
      0,
      0, // X, Y
      "ui_v2",
      frame, // Атлас и имя кадра
      width,
      height, // Желаемая ширина и высота кнопки
      corner,
      corner, // Левый отступ, Правый отступ
      corner,
      corner, // Верхний отступ, Нижний отступ
    );

    // 2. Создаем текст с красивой черной обводкой для читаемости
    const txt = this.scene.add
      .text(0, 0, text, {
        fontSize: fontSize,
        color: textColor,
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    // 3. Собираем в контейнер
    const btnContainer = this.scene.add.container(x, y, [img, txt]);

    // 4. Вешаем интерактивность на картинку
    img
      .setInteractive({ useHandCursor: true })
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          lx: number,
          ly: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          event.stopPropagation();
          // Анимация "вдавливания" кнопки
          this.scene.tweens.add({
            targets: btnContainer,
            scale: 0.9,
            duration: 60,
            yoyo: true,
            onComplete: () => onClick(),
          });
        },
      )
      .on("pointerover", () => {
        img.setTint(0xcccccc);
      }) // Слегка затемняем при наведении
      .on("pointerout", () => {
        img.clearTint();
      });

    return btnContainer;
  }

  private createUI() {
    this.container = this.scene.add.container(0, 0).setDepth(100);

    // 1. БЛОКИРАТОР КЛИКОВ (вместо черного фона)
    // Делаем невидимую зону на весь экран, чтобы клики не проходили сквозь меню на игровое поле
    const clickBlocker = this.scene.add
      .zone(
        this.scene.scale.width / 2,
        this.scene.scale.height / 2,
        this.scene.scale.width,
        this.scene.scale.height,
      )
      .setInteractive()
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          lx: number,
          ly: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          event.stopPropagation();
        },
      );

    // 2. КРАСИВАЯ ПОДЛОЖКА (ФОН ДЛЯ КНОПОК)
    const panelCorner = 60;
    const menuPanel = this.scene.add.nineslice(
      this.scene.scale.width / 2,
      515, // Ставим по центру, чуть ниже заголовка
      "ui_v2",
      "woodPanelMenu",
      500,
      660, // Ширина и высота этого окна
      panelCorner + 50,
      panelCorner + 50,
      panelCorner + 50,
      panelCorner + 50,
    );

    // 3. БАННЕР ЗАГОЛОВКА
    const banner = this.scene.add.image(
      this.scene.scale.width / 2,
      205,
      "ui_v2",
      "blueBannerDetail",
    );
    banner.setScale(1.2);

    const title = this.createCurvedTitle(
      this.scene.scale.width / 2,
      210,
      "Random Tower Defense",
      1400, // Тот самый радиус, который ты подобрал
      0.34, // Тот самый разброс
      false, // Выгиб вниз (не радуга)
      "34px",
      "#FFFFFF",
      "#3d2817",
      8,
    );

    // 4. КНОПКИ
    const btnNewGame = this.createButton(
      this.scene.scale.width / 2,
      320,
      "redButton",
      "Начать новую игру",
      350,
      95,
      "28px",
      "#ffffff",
      () => {
        this.showDifficultyMenu();
      },
    );

    const btnLoadGame = this.createButton(
      this.scene.scale.width / 2,
      415,
      "greenButton",
      "Загрузить игру",
      280,
      75,
      "24px",
      "#ffffff",
      () => {
        this.scene.showInputMenu(
          "Введите 18-значный код:",
          18,
          (code) => {
            if (code.length === 18) {
              const success = this.scene.metaProgress.applyCode(code);
              if (success) {
                this.scene.showNotification("✅ Прогресс успешно загружен!");
              } else {
                this.scene.showNotification("❌ Неверный код или чужой Ник!");
              }
            } else {
              this.scene.showNotification(
                "❌ Код должен быть ровно 18 символов!",
              );
            }
          },
          true,
          18,
        );
      },
    );

    const btnHowToPlay = this.createButton(
      this.scene.scale.width / 2,
      500,
      "blueButton",
      "Как играть",
      280,
      75,
      "22px",
      "#ffffff",
      () => {
        this.scene.showHowToPlay();
      },
    );

    const btnAchievements = this.createButton(
      this.scene.scale.width / 2,
      585,
      "lightButtonClear2",
      "Достижения",
      280,
      75,
      "22px",
      "#ffd700",
      () => {
        this.scene.showAchievementsMenu();
      },
    );

    const btnResetProfile = this.createButton(
      this.scene.scale.width / 2,
      670,
      "redButton",
      "Сбросить профиль",
      280,
      75,
      "20px",
      "#ffffff",
      () => this.scene.resetProfile(),
    );

    const btnBugReport = this.createButton(
      this.scene.scale.width / 2,
      755,
      "violetButton",
      "Сообщить об ошибке",
      280,
      75,
      "20px",
      "#ffaaaa",
      () => {
        this.scene.showBugReport();
      },
    );

    // ⚠️ ПОРЯДОК СБОРКИ ОЧЕНЬ ВАЖЕН:
    // Сначала Блокиратор, потом Подложка(menuPanel), и только поверх неё — Баннер и Кнопки!
    this.container.add([
      clickBlocker,
      menuPanel,
      banner,
      title,
      btnNewGame,
      btnLoadGame,
      btnHowToPlay,
      btnBugReport,
      btnAchievements,
      btnResetProfile,
    ]);
  }

  private createDifficultyMenu() {
    this.difficultyMenuContainer = this.scene.add
      .container(0, 0)
      .setDepth(110)
      .setVisible(false);

    // 1. Невидимый блокиратор кликов на весь экран
    const clickBlocker = this.scene.add
      .zone(
        this.scene.scale.width / 2,
        this.scene.scale.height / 2,
        this.scene.scale.width,
        this.scene.scale.height,
      )
      .setInteractive()
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          lx: number,
          ly: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          event.stopPropagation();
        },
      );

    // 2. Красивая подложка (вытянутая вниз под список)
    const panelCorner = 60;
    const menuPanel = this.scene.add.nineslice(
      this.scene.scale.width / 2,
      480,
      "ui_v2",
      "woodPanelMenu",
      500,
      750,
      panelCorner + 50,
      panelCorner + 50,
      panelCorner + 50,
      panelCorner + 50,
    );

    const banner = this.scene.add.image(
      this.scene.scale.width / 2,
      120,
      "ui_v2",
      "blueBannerDetail",
    );
    banner.setScale(1.1);

    const title = this.createCurvedTitle(
      this.scene.scale.width / 2,
      125,
      "Выберите сложность",
      1500,
      0.27,
      false,
      "32px",
      "#FFFFFF",
      "#3d2817",
      8,
    );

    // Собираем фон в правильном порядке
    this.difficultyMenuContainer.add([clickBlocker, menuPanel, banner, title]);

    const difficulties: {
      name: string;
      id: Difficulty;
      mult: number;
      color: string;
      gold: number;
    }[] = [
      {
        name: "Легко (75% ХП)",
        id: "easy",
        mult: 0.75,
        color: "#55ff55",
        gold: 500,
      },
      {
        name: "Нормально (100% ХП)",
        id: "normal",
        mult: 1.0,
        color: "#ffffff",
        gold: 500,
      },
      {
        name: "Сложно (125% ХП)",
        id: "hard",
        mult: 1.25,
        color: "#ffff55",
        gold: 600,
      },
      {
        name: "Кошмар (150% ХП)",
        id: "nightmare",
        mult: 1.5,
        color: "#ffaa00",
        gold: 700,
      },
      {
        name: "Ад (200% ХП)",
        id: "hell",
        mult: 2.0,
        color: "#ff5555",
        gold: 800,
      },
      {
        name: "Экстрим (250% ХП)",
        id: "extreme",
        mult: 2.5,
        color: "#cc0000",
        gold: 900,
      },
      {
        name: "Режим богов (300% ХП)",
        id: "god",
        mult: 3.0,
        color: "#ff00ff",
        gold: 1000,
      },
    ];

    let startY = 212;
    difficulties.forEach((diff) => {
      const btn = this.createButton(
        this.scene.scale.width / 2,
        startY,
        "lightButtonClear2",
        diff.name,
        320,
        58,
        "20px",
        diff.color,
        () => {
          hideTooltip();
          this.difficultyMenuContainer.setVisible(false);
          this.scene.startGame(
            diff.id,
            diff.mult,
            diff.gold,
            this.isMadnessMode,
          );
        },
      );

      this.difficultyMenuContainer.add(btn);
      startY += 63;
    });

    // Чекбокс режима "Безумие"
    const madnessY = startY + 20;
    const centerX = this.scene.scale.width / 2;

    const checkBg = this.scene.add
      .image(-48, 0, "ui_v2", "squareWoodButtonClear")
      .setDisplaySize(34, 34);

    const checkMark = this.scene.add
      .text(-48, -1, "✓", {
        fontSize: "24px",
        color: "#ff4444",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setVisible(this.isMadnessMode);

    const madnessTitle = this.scene.add
      .text(-22, 0, "Безумие", {
        fontSize: "22px",
        color: this.isMadnessMode ? "#ff6655" : "#ffe0b2",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    const toggleMadness = () => {
      this.isMadnessMode = !this.isMadnessMode;
      checkMark.setVisible(this.isMadnessMode);
      madnessTitle.setColor(this.isMadnessMode ? "#ff6655" : "#ffe0b2");
    };

    const madnessTooltipText =
      "РЕЖИМ «БЕЗУМИЕ»\n" +
      "• Божественная кара (с 4-й волны, кд 1 волна):\n" +
      "  шанс 6% (+6% за каждую волну без кары, до 65%)\n" +
      "  Молния бьёт в случайную башню: −1 уровень,\n" +
      "  а башня 1 ур. уничтожается (если не единственная).\n" +
      "• Золото за убийство мобов и боссов: +25%.\n" +
      "• Зачёт победы: x3 до «Сложно» вкл., x2 на «Кошмар»+.";

    const madnessHitZone = this.scene.add
      .zone(10, 0, 200, 44)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => checkBg.setTint(0xdddddd))
      .on("pointerout", () => checkBg.clearTint());

    attachTooltipWithAction(
      this.scene,
      madnessHitZone,
      madnessTooltipText,
      toggleMadness,
      { position: "above-target" },
    );

    const madnessRow = this.scene.add.container(centerX, madnessY, [
      madnessHitZone,
      checkBg,
      checkMark,
      madnessTitle,
    ]);
    this.difficultyMenuContainer.add(madnessRow);

    // Кнопка НАЗАД (используем красную кнопку с крестиком или обычную)
    const btnBack = this.createButton(
      centerX,
      madnessY + 58,
      "redButton",
      "НАЗАД",
      200,
      53,
      "22px",
      "#ffffff",
      () => {
        hideTooltip();
        this.difficultyMenuContainer.setVisible(false);
        this.container.setVisible(true);
      },
    );

    this.difficultyMenuContainer.add(btnBack);
  }

  public showDifficultyMenu() {
    this.container.setVisible(false);
    this.difficultyMenuContainer.setVisible(true);
  }

  public setVisible(visible: boolean) {
    this.container.setVisible(visible);
    if (!visible) {
      hideTooltip();
      this.difficultyMenuContainer.setVisible(false);
    }
  }

  public get isVisible(): boolean {
    return this.container.visible;
  }
}
