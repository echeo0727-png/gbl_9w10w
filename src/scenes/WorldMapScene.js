const COLORS = {
  background: 0x102644,
  land: 0x2a5b6e,
  player: 0xf8d76e,
  city: 0x6ee7c3,
  text: 0xf4f7fb,
};

const TARGET_CITIES = [
  { name: "미국 뉴욕", x: 300, y: 315, labelY: 348 },
  { name: "프랑스 파리", x: 615, y: 267, labelY: 228 },
  { name: "이집트 카이로", x: 670, y: 375, labelY: 414 },
  { name: "중국 상하이", x: 880, y: 328, labelY: 367 },
];

const KOREA = { x: 985, y: 294 };

export class WorldMapScene extends Phaser.Scene {
  constructor() {
    super("world-map");
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.background);
    this.cityMarkers = new Map();
    this.drawMap();
    this.drawRoute();
    this.drawHeader();
    this.drawCities();
    this.drawStartPoint();
    this.drawFooter();
  }

  drawMap() {
    const map = this.add.graphics();
    map.lineStyle(1, COLORS.text, 0.12);

    for (let x = 80; x <= 1200; x += 140) {
      map.lineBetween(x, 140, x, 565);
    }

    for (let y = 145; y <= 565; y += 105) {
      map.lineBetween(80, y, 1200, y);
    }

    map.fillStyle(COLORS.land, 1);
    this.fillLand(map, [
      [120, 210], [250, 175], [365, 205], [390, 278], [330, 355], [295, 430],
      [235, 420], [210, 345], [145, 310],
    ]);
    this.fillLand(map, [
      [420, 195], [535, 170], [645, 195], [675, 275], [635, 345], [555, 350],
      [520, 420], [470, 390], [475, 310], [430, 275],
    ]);
    this.fillLand(map, [
      [670, 185], [825, 165], [1000, 200], [1135, 255], [1095, 335], [960, 350],
      [865, 420], [765, 380], [735, 300], [665, 265],
    ]);
    this.fillLand(map, [
      [825, 445], [965, 438], [1035, 485], [950, 535], [830, 515],
    ]);

    this.add.text(245, 458, "북아메리카", this.continentLabelStyle()).setOrigin(0.5);
    this.add.text(545, 370, "유럽", this.continentLabelStyle()).setOrigin(0.5);
    this.add.text(575, 455, "아프리카", this.continentLabelStyle()).setOrigin(0.5);
    this.add.text(888, 430, "아시아", this.continentLabelStyle()).setOrigin(0.5);
  }

  continentLabelStyle() {
    return {
      color: "#f4f7fb",
      fontSize: "16px",
      alpha: 0.38,
    };
  }

  fillLand(graphics, points) {
    graphics.fillPoints(points.map(([x, y]) => new Phaser.Geom.Point(x, y)), true);
  }

  drawHeader() {
    this.add.text(64, 48, "세계 여행", {
      color: "#f4f7fb",
      fontSize: "36px",
      fontStyle: "700",
    });

    this.add.text(64, 96, "한국에서 출발해 세계의 도시를 방문하세요", {
      color: "#f4f7fb",
      fontSize: "20px",
      alpha: 0.78,
    });
  }

  drawCities() {
    TARGET_CITIES.forEach((city) => {
      const halo = this.add.circle(city.x, city.y, 16, COLORS.city, 0.16).setDepth(2);
      const dot = this.add.circle(city.x, city.y, 7, COLORS.city).setDepth(2);
      const label = this.add.text(city.x, city.labelY, city.name, {
        color: "#f4f7fb",
        fontSize: "18px",
        fontStyle: "600",
      }).setDepth(2).setOrigin(0.5);

      this.cityMarkers.set(city.name, { halo, dot, label });
    });
  }

  drawStartPoint() {
    this.add.circle(KOREA.x, KOREA.y, 24, COLORS.player, 0.18).setDepth(2);
    this.add.circle(KOREA.x, KOREA.y, 12, COLORS.player).setDepth(2);
    this.add.text(KOREA.x, 245, "한국", {
      color: "#f8d76e",
      fontSize: "20px",
      fontStyle: "700",
    }).setDepth(2).setOrigin(0.5);
    this.add.text(KOREA.x, 271, "출발", {
      color: "#f4f7fb",
      fontSize: "16px",
      alpha: 0.78,
    }).setDepth(2).setOrigin(0.5);
  }

  drawFooter() {
    this.add.rectangle(640, 600, 1150, 1, COLORS.text, 0.22);
    this.add.text(64, 622, "첫 도착지", {
      color: "#f4f7fb",
      fontSize: "16px",
      alpha: 0.72,
    });
    this.destinationText = this.add.text(64, 652, "아직 정해지지 않았어요", {
      color: "#f4f7fb",
      fontSize: "24px",
      fontStyle: "700",
    });

    this.add.circle(438, 637, 7, COLORS.player);
    this.add.text(456, 624, "한국 출발", {
      color: "#f4f7fb",
      fontSize: "18px",
    });
    this.add.circle(438, 674, 6, COLORS.city);
    this.add.text(456, 661, "4개 도시 중 무작위 선정", {
      color: "#f4f7fb",
      fontSize: "18px",
    });

    this.drawDestinationButton();
  }

  drawDestinationButton() {
    const button = this.add.rectangle(1050, 655, 300, 76, COLORS.player)
      .setInteractive({ useHandCursor: true });
    const label = this.add.text(1050, 655, "첫 도착지 정하기", {
      color: "#102644",
      fontSize: "22px",
      fontStyle: "700",
    }).setOrigin(0.5);

    button.on("pointerdown", () => this.chooseFirstDestination());
    button.on("pointerover", () => button.setAlpha(0.86));
    button.on("pointerout", () => button.setAlpha(1));

    this.destinationButton = { button, label };
  }

  chooseFirstDestination() {
    if (this.firstDestination) {
      return;
    }

    this.firstDestination = Phaser.Utils.Array.GetRandom(TARGET_CITIES);
    this.destinationText.setText(`${this.firstDestination.name} 확정`);
    this.destinationText.setColor("#6ee7c3");
    this.highlightDestination(this.firstDestination);
    this.drawRoute(this.firstDestination);

    this.destinationButton.button.disableInteractive().setAlpha(0.72);
    this.destinationButton.label.setText("첫 도착지 확정");
  }

  highlightDestination(city) {
    const marker = this.cityMarkers.get(city.name);
    marker.halo.setRadius(27).setAlpha(0.28);
    marker.dot.setRadius(10);
    marker.label.setColor("#6ee7c3");
  }

  drawRoute(city) {
    if (!this.route) {
      this.route = this.add.graphics().setDepth(1);
    }

    this.route.clear();

    if (!city) {
      return;
    }

    this.route.lineStyle(3, COLORS.player, 0.72);
    this.route.lineBetween(KOREA.x, KOREA.y, city.x, city.y);
  }
}
