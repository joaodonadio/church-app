# Quadros renderizados do herói

Coloque aqui as sequências de imagens de cada cena:

```
public/frames/{cena}/{desktop|mobile}/0001.avif (desktop) · 0001.webp (celular)
```

Cenas: `01-chegada`, `02-porta`, `03-nave`, `04-altar`, `05-comunhao`, `06-olhar`.

O site lê esta pasta no build. Cena com quadros → o canvas desenha a sequência por cima da
ilustração. Cena sem quadros → continua a ilustração SVG. Veja "Renders do Blender" no README.
