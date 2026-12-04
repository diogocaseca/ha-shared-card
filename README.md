# Shared Card para Home Assistant

Defina um card **uma única vez** e use-o em **qualquer dashboard**. Edite o card
num só lugar e todos os dashboards que o usam são atualizados na hora.

Funciona com qualquer card do HA — nativos (`tile`, `entities`, `grid`,
`vertical-stack`, …) e custom cards instalados.

## Instalação

### HACS (recomendado)
1. HACS → ⋮ → **Repositórios personalizados** → adicione `https://github.com/diogocaseca/ha-shared-card`, categoria **Integração**.
2. Instale **Shared Card** e reinicie o Home Assistant.
3. **Configurações → Dispositivos e serviços → Adicionar integração → Shared Card**.

### Manual
Copie `custom_components/shared_card` para `<config>/custom_components/`, reinicie e adicione a integração.

> Não é preciso adicionar recursos (resources) no dashboard: a integração carrega o card automaticamente em todos os frontends.
> Depois de atualizar, faça um refresh forçado do navegador (Ctrl+Shift+R) se o card antigo continuar em cache.

## Uso

1. Abra **Shared Card** na barra lateral (apenas administradores).
2. Clique em **Novo card**, dê um nome e configure o card — com pré-visualização ao vivo. O botão **Visual / Código**
   alterna entre o editor visual do próprio Home Assistant (o mesmo dos dashboards, com a aba *Visibilidade*) e o
   editor de YAML; dá para trocar a qualquer momento sem perder o que foi feito. Cards sem editor visual abrem direto
   no código.
   Cards que agrupam outros cards (como `simple-swipe-card`) podem abrir os cards internos no popup de edição do HA
   (o lápis de cada card), assim como nos dashboards.
   - **Já tem o card num dashboard?** Abra o card no editor do dashboard → *Mostrar editor de código*, copie e cole no painel.
     Também aceita o trecho copiado do YAML bruto do dashboard (com `- ` na frente e indentado) e JSON.
   - **Ou importe direto:** **Importar de um dashboard** lista todos os cards dos seus dashboards (inclusive os que estão
     dentro de stacks). Escolha um, e ele vira shared card. Por padrão, o card original no dashboard é trocado por
     `custom:shared-card`, e as opções de posição (`grid_options`, `visibility`, `view_layout`) continuam no dashboard.
     Se o card tiver `visibility`, a opção *Levar a visibilidade para o shared card* (marcada por padrão) leva as
     condições para a definição, e elas passam a valer em todos os dashboards. Desmarque para mantê-las só no dashboard.
     Se você escolher um card que usa variáveis `${…}` de um card em volta dele (como `config-template-card`), o painel
     avisa e oferece selecionar o card de fora, para importar o template inteiro.
     Se o dashboard for alterado nesse meio-tempo, nada é importado e a lista é recarregada.
     Dashboards automáticos precisam primeiro de *Assumir controle*. Dashboards em modo YAML não aparecem.
3. Em qualquer dashboard, adicione o card **Shared card** (pelo seletor de cards) ou em YAML:

```yaml
type: custom:shared-card
card_id: luzes_sala
```

O painel mostra o snippet pronto para copiar e em quais dashboards cada card é usado.

O **ID** (`card_id`) é gerado a partir do nome, mas pode ser editado ao criar, ao importar ou depois. Quando você muda
o ID de um card existente, as referências a ele nos dashboards (modo storage) e dentro de outros shared cards são
atualizadas automaticamente.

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

### Visibilidade

Há dois lugares para colocar condições de visibilidade, e dá para usar os dois juntos:

- **No card do dashboard** (aba *Visibilidade* do editor, ou `visibility:` no `custom:shared-card`): vale só naquele
  dashboard.
- **Na definição do shared card** (`visibility:` na raiz do YAML no painel): vale em todos os lugares onde ele é usado
  e aceita variáveis. Quando o card fica oculto, o espaço dele no grid de seções também some.

```yaml
type: tile
entity: "[[entidade]]"
visibility:
  - condition: state
    entity: "[[entidade]]"
    state: "on"
```

### Layout em seções

Em dashboards do tipo *sections*, o tamanho vem do card interno. Para fixar, use
`grid_options` no shared card ou no `custom:shared-card` do dashboard.

### Aninhamento

Um shared card pode conter outros (`vertical-stack` com vários `custom:shared-card`).
Loops (A → B → A) são detectados e mostram um erro em vez de travar o navegador.

## API WebSocket

| Comando | Admin | Descrição |
|---|---|---|
| `shared_card/list` | | Lista os cards |
| `shared_card/subscribe` | | Lista inicial + eventos `created`/`updated`/`deleted` |
| `shared_card/create` | ✓ | `name`, `card_id?`, `yaml` ou `config` |
| `shared_card/update` | ✓ | `card_id`, `new_card_id?`, `name?`, `yaml` ou `config` |
| `shared_card/dump_yaml` | | `config` → `yaml` |
| `shared_card/delete` | ✓ | `card_id` |
| `shared_card/parse_yaml` | | Converte YAML em objeto (pré-visualização); com `details: true`, erros voltam no resultado com linha e coluna |

Os cards ficam salvos em `<config>/.storage/shared_card` (incluído nos backups do HA).

## Licença

[MIT](LICENSE)
