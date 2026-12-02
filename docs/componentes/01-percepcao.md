# Percepção e tratamento de inputs

## Responsabilidade

Validar caso, pedido e configuração antes de iniciar o ciclo agêntico.

## Entradas

- Caso em `PEDIDOS!A2`.
- Pedido em `PEDIDOS!B2`.
- Modo em `CONFIG!B2`.
- Modelo e pasta em `CONFIG`.

## Implementação

- `src/modules/percepcao.gs`: `validarPedido` e menu.
- `src/JurisAgent.gs`: fluxo principal de validação.

## Testes

- C001 válido.
- C002 bloqueado.
- Pedido vazio.
- Configuração incompleta no modo REAL.
