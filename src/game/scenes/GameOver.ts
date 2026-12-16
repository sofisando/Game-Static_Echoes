import { Scene } from 'phaser';

export interface DatosFinal {
    titulo?: string;
    subtitulo?: string;
    color?: string;
}

export class GameOver extends Scene
{
    camera: Phaser.Cameras.Scene2D.Camera;
    background: Phaser.GameObjects.Image;
    gameover_text : Phaser.GameObjects.Text;

    constructor ()
    {
        super('GameOver');
    }

    create (data?: DatosFinal)
    {
        this.camera = this.cameras.main
        this.camera.setBackgroundColor(data?.color ?? '#ff0000');

        this.background = this.add.image(400, 300, 'background');
        this.background.setAlpha(data ? 0.2 : 0.5);

        this.gameover_text = this.add.text(400, 280, data?.titulo ?? 'Game Over', {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        });
        this.gameover_text.setOrigin(0.5);

        if (data?.subtitulo) {
            this.add.text(400, 360, data.subtitulo, {
                fontFamily: 'Courier', fontSize: 20, color: '#ffffff',
                stroke: '#000000', strokeThickness: 4,
                align: 'center'
            }).setOrigin(0.5);
        }

        const reiniciar = () => {
            this.scene.start('MainMenu');
        };

        this.input.once('pointerdown', reiniciar);
        this.input.keyboard?.once('keydown-ENTER', reiniciar);
    }
}
