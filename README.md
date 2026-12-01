# Shared Cards para Home Assistant

Defina um card **uma única vez** e use-o em **qualquer dashboard**. Edite o card
num só lugar e todos os dashboards que o usam são atualizados na hora.

Funciona com qualquer card do HA — nativos (`tile`, `entities`, `grid`,
`vertical-stack`, …) e custom cards instalados.

## Instalação

### HACS (recomendado)
1. HACS → ⋮ → **Repositórios personalizados** → adicione `https://github.com/diogocaseca/ha-shared-card`, categoria **Integração**.
2. Instale **Shared Cards** e reinicie o Home Assistant.
3. **Configurações → Dispositivos e serviços → Adicionar integração → Shared Cards**.

### Manual
Copie `custom_components/shared_cards` para `<config>/custom_components/`, reinicie e adicione a integração.

> Não é preciso adicionar recursos (resources) no dashboard: a integração carrega o card automaticamente em todos os frontends.
> Depois de atualizar, faça um refresh forçado do navegador (Ctrl+Shift+R) se o card antigo continuar em cache.

## Uso

1. Abra **Shared Cards** na barra lateral (apenas administradores).
2. Clique em **Novo card**, dê um nome e escreva a configuração YAML do card — com pré-visualização ao vivo.
   - **Já tem o card num dashboard?** Abra o card no editor do dashboard → *Mostrar editor de código*, copie e cole no painel.
     Também aceita o trecho copiado do YAML bruto do dashboard (com `- ` na frente e indentado) e JSON.
   - **Ou importe direto:** **Importar de um dashboard** lista todos os cards dos seus dashboards (inclusive os que estão
     dentro de stacks). Escolha um, e ele vira shared card. Por padrão, o card original no dashboard é trocado por
     `custom:shared-card`, e as opções de posição (`grid_options`, `visibility`, `view_layout`) continuam no dashboard.
     Se o dashboard for alterado nesse meio-tempo, nada é importado e a lista é recarregada.
     Dashboards automáticos precisam primeiro de *Assumir controle*. Dashboards em modo YAML não aparecem.
3. Em qualquer dashboard, adicione o card **Shared card** (pelo seletor de cards) ou em YAML:

```yaml
type: custom:shared-card
card_id: luzes_sala
```

O painel mostra o snippet pronto para copiar e em quais dashboards cada card é usado.

### Variáveis

Use `[[nome]]` no shared card e passe valores diferentes em cada uso:

```yaml
# Shared card "luz_comodo"
type: tile
entity: "[[entidade]]"
name: "Luz – [[comodo]]"
```

```yaml
# No dashboard
type: custom:shared-card
card_id: luz_comodo
variables:
  entidade: light.sala
  comodo: Sala
```

Se o valor inteiro de um campo for `"[[var]]"`, a variável é inserida com o tipo original
(listas e objetos também funcionam, ex.: `entities: "[[lista]]"`).

### Layout em seções

Em dashboards do tipo *sections*, o tamanho vem do card interno. Para fixar, use
`grid_options` no shared card ou no `custom:shared-card` do dashboard.

### Aninhamento

Um shared card pode conter outros (`vertical-stack` com vários `custom:shared-card`).
Loops (A → B → A) são detectados e mostram um erro em vez de travar o navegador.

## API WebSocket

| Comando | Admin | Descrição |
|---|---|---|
| `shared_cards/list` | | Lista os cards |
| `shared_cards/subscribe` | | Lista inicial + eventos `created`/`updated`/`deleted` |
| `shared_cards/create` | ✓ | `name`, `card_id?`, `yaml` ou `config` |
| `shared_cards/update` | ✓ | `card_id`, `name?`, `yaml` ou `config` |
| `shared_cards/delete` | ✓ | `card_id` |
| `shared_cards/parse_yaml` | | Converte YAML em objeto (pré-visualização) |

Os cards ficam salvos em `<config>/.storage/shared_cards` (incluído nos backups do HA).

## Licença

[MIT](LICENSE)
