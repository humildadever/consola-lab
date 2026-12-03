; PINTOR - desenha com o cursor. Setas (1 a 4) movem, A (5) muda de cor, B (6) limpa o ecrã.
; $FF = tecla premida, $FD = contador de frames.
.org $0600
ptr   = $10
x     = $12
y     = $13
col   = $14
last  = $15
prev  = $16
tick  = $17
new   = $18

start:
  LDA #16
  STA x
  STA y
  LDA #2
  STA col
  JSR plot
loop:
  LDA $FD            ; uma volta por frame
  CMP last
  BEQ loop
  STA last
  INC tick
  LDX $FF            ; X = tecla atual
  LDA #0
  STA new            ; new = 1 se a tecla acabou de ser premida
  CPX prev
  BEQ same
  INC new
same:
  STX prev
  CPX #5
  BNE notA
  LDA new
  BEQ loop
  INC col            ; A: próxima cor (1 a 15)
  LDA col
  AND #$0F
  BNE colok
  LDA #1
colok:
  STA col
  JSR plot
  JMP loop
notA:
  CPX #6
  BNE notB
  LDA new
  BEQ loop
  JSR clear          ; B: limpa e desenha o cursor
  JSR plot
  JMP loop
notB:
  LDA tick           ; os movimentos acontecem de 4 em 4 frames
  AND #3
  BNE loop
  CPX #1
  BNE notup
  LDA y
  BEQ notup
  DEC y
notup:
  CPX #2
  BNE notdown
  LDA y
  CMP #31
  BEQ notdown
  INC y
notdown:
  CPX #3
  BNE notleft
  LDA x
  BEQ notleft
  DEC x
notleft:
  CPX #4
  BNE notright
  LDA x
  CMP #31
  BEQ notright
  INC x
notright:
  JSR plot
  JMP loop

plot:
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

clear:               ; põe os 4 blocos de 256 bytes do ecrã a zero
  LDA #0
  TAY
cl:
  STA $0200,Y
  STA $0300,Y
  STA $0400,Y
  STA $0500,Y
  INY
  BNE cl
  RTS
