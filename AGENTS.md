# Directrizes e Regras do Projecto (Calculadora de Estacionamento)

## Preferências da Aplicação e Layout
1. **Sem Modo Tempo Real**: O cálculo de estacionamento deve basear-se exclusivamente nas datas e horas manualmente selecionadas para Entrada e Saída. O ticking em tempo real e os botões/indicadores de "Modo Tempo Real Ativo" foram desativados.
2. **Layout Vertical Alinhado**: A janela de resultados (painel azul) fica posicionada logo abaixo da janela de formulário de tempos (painel branco), ambas com largura e alinhamento consistentes em `max-w-4xl mx-auto`.
3. **Botão Reset para Limpeza dos Campos**:
   - Os botões "Entrada Agora" e "Saída Agora" foram removidos.
   - No cabeçalho da secção de tempos existe um botão **Reset** com ícone `RotateCcw`.
   - Ao clicar em Reset, os campos de data e hora de entrada e saída ficam completamente em branco (`null`), preparados para uma nova utilização do utilizador.
4. **Visibilidade dos Campos de Data e Hora**: Os inputs de data e selectores de hora mantêm min-widths e tamanhos suficientes para garantir que toda a data (`DD/MM/AAAA`) e horas fiquem legíveis sem truncamento.
5. **Regra do Tarifário de Estacionamento (Frações de 15 min)**:
   - 1ª fração (0-15 min): 0,40€
   - 2ª fração (15-30 min): 0,30€
   - 3ª fração (30-45 min): 0,30€
   - 4ª fração (45-60 min): 0,30€ (Total de 1 hora = 1,30€)
   - De 1 hora até 5 horas (frações 5 a 20): 0,20€ por cada fração de 15 min
   - Após 5 horas (> 300 min): 0,40€ por cada fração de 15 min
6. **Respeito pelo Tecto Máximo do Parque**: Independentemente da duração do estacionamento (horas ou múltiplos dias), o valor total a pagar é limitado ao tecto/valor máximo por 24 horas indicado no tarifário (ex: 20,00€ por cada ciclo de 24 horas), garantindo que o acumulado das frações nunca ultrapasse o valor máximo do parque.
7. **Nome da Aplicação e Identidade**: O nome oficial da aplicação é `Calculo de Estacionamento`. O emblema "PWA" e o separador "Histórico" no menu superior mantêm-se ocultados para manter o layout limpo e direto.
8. **Assinatura e Direitos de Autor**: Incluída no código, nos metadados HTML e no rodapé visível a menção: "© 2026 João Filipe Pericão. Todos os direitos reservados."

