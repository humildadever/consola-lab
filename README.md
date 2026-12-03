# Consola Lab

Curso interativo em português para construir uma consola de videojogos, de iniciante a pro: eletrónica, componentes, PCB, comandos, cartuchos, vídeo, áudio e firmware.

## Instalar no Android
1. Abre a página de [Releases](../../releases/latest) no telemóvel e descarrega o ficheiro `.apk`.
2. Abre o ficheiro. Se o Android pedir, permite instalar apps desta origem (Definições, Segurança).
3. A app funciona sem ligação à internet.

Requer Android 8.0 ou superior.

## Conteúdo do repositório
- `assets/www/` — a app web empacotada no APK (offline)
- `src/`, `res/`, `AndroidManifest.xml` — projeto Android (WebView)
- `web-src/` — cópia antiga do código web

## Nota
O APK é assinado com uma chave própria do autor, que não está neste repositório. Se compilares tu mesmo, o APK terá outra assinatura e não atualiza por cima do instalado.
