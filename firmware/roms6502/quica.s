; QUICA - um ponto que ressalta nas paredes e deixa um rasto colorido.
; Ecrã 32x32 a partir de $0200 (1 byte por pixel, cor 0-15). $FD = contador de frames.
.org $0600
ptr   = $10        ; ponteiro para o pixel (2 bytes)
x     = $12
y     = $13
dx    = $14        ; 1 ou $FF (= -1)
dy    = $15
col   = $16
last  = $17

start:
  LDA #5
  STA x
  LDA #9
  STA y
  LDA #1
  STA dx
  STA dy
  STA col
loop:
  LDA $FD            ; espera pela próxima frame (60 por segundo)
  CMP last
  BEQ loop
  STA last
  JSR plot
  CLC                ; x = x + dx
  LDA x
  ADC dx
  STA x
  CLC                ; y = y + dy
  LDA y
  ADC dy
  STA y
  LDA x              ; ressalta na esquerda e na direita
  BNE notleft
  LDA #1
  STA dx
notleft:
  CMP #31
  BNE notright
  LDA #$FF
  STA dx
notright:
  LDA y              ; ressalta em cima e em baixo
  BNE nottop
  LDA #1
  STA dy
nottop:
  CMP #31
  BNE notbottom
  LDA #$FF
  STA dy
notbottom:
  INC col            ; cor seguinte (1 a 15)
  LDA col
  AND #$0F
  BNE colok
  LDA #1
colok:
  STA col
  JMP loop

plot:                ; desenha a cor "col" em (x,y): endereço = $0200 + y*32 + x
  LDA y
  LSR
  LSR
  LSR
  CLC
  ADC #2
  STA ptr+1
  LDA y
  AND #7
  ASL
  ASL
  ASL
  ASL
  ASL
  ORA x
  STA ptr
  LDA col
  LDY #0
  STA (ptr),Y
  RTS
