# Inscrições do site → Google Planilhas

Cada envio do formulário "Comece por aqui sua inscrição" vira uma linha na planilha, com data e hora.
Quando a pessoa clica em "Abrir o WhatsApp" depois do envio, a coluna **Clicou no WhatsApp** é marcada com "Sim".
Assim a equipe filtra quem ficou com "Não" e chama pelo link da coluna **Link WhatsApp**.

## 1. Criar a planilha e o script

1. Crie uma planilha nova no Google Planilhas (ex.: "Inscrições Foco no POCUS").
2. Menu **Extensões → Apps Script**.
3. Apague o que estiver no editor e cole o código abaixo.
4. Troque `TROQUE-ESTA-SENHA` por uma senha longa qualquer (ela vai também na Vercel, passo 3).
5. Salve (ícone de disquete).

```js
const TOKEN = "TROQUE-ESTA-SENHA";
const ABA = "Inscrições";
const COLUNAS = [
  "Data e hora", "Nome", "WhatsApp", "Link WhatsApp", "Turma", "Momento da carreira",
  "Clicou no WhatsApp", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
  "Página", "ID",
];

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  if (data.token !== TOKEN) return resposta({ ok: false, error: "token" });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    const aba = planilha.getSheetByName(ABA) || planilha.insertSheet(ABA);
    if (aba.getLastRow() === 0) {
      aba.appendRow(COLUNAS);
      aba.setFrozenRows(1);
      aba.getRange(1, 1, 1, COLUNAS.length).setFontWeight("bold");
    }

    if (data.tipo === "whatsapp") {
      const ids = aba.getRange(1, COLUNAS.length, aba.getLastRow(), 1).getValues();
      for (let i = ids.length - 1; i >= 1; i--) {
        if (ids[i][0] === data.id) {
          aba.getRange(i + 1, COLUNAS.indexOf("Clicou no WhatsApp") + 1).setValue("Sim");
          break;
        }
      }
      return resposta({ ok: true });
    }

    aba.appendRow([
      data.dataHora, data.nome, data.whatsapp, data.linkWhatsapp, data.turma, data.momento,
      "Não", data.utm_source, data.utm_medium, data.utm_campaign, data.utm_content, data.utm_term,
      data.pagina, data.id,
    ]);
    return resposta({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```

## 2. Publicar o script

1. No Apps Script, botão **Implantar → Nova implantação**.
2. Tipo: **App da Web**.
3. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**.
4. Clique em **Implantar**, autorize com a conta Google e copie a **URL do app da Web** (termina em `/exec`).

> Se depois mudar o código do script, use **Implantar → Gerenciar implantações → editar (lápis) → Versão: nova versão**,
> para manter a mesma URL.

## 3. Configurar na Vercel

Em **Settings → Environment Variables** do projeto, crie:

| Nome | Valor |
| --- | --- |
| `INSCRICOES_WEBHOOK_URL` | a URL copiada no passo 2 |
| `INSCRICOES_WEBHOOK_TOKEN` | a mesma senha do `TOKEN` do script |

Depois faça um novo deploy (Deployments → ⋯ → Redeploy) para as variáveis valerem.

## Como testar

Preencha o formulário no site com um nome de teste. Em poucos segundos a linha aparece na aba "Inscrições".
Clique em "Abrir o WhatsApp" e confira se a coluna "Clicou no WhatsApp" mudou para "Sim". Depois apague a linha de teste.

Se a planilha estiver fora do ar ou mal configurada, o site não perde o contato: a pessoa ainda vê o botão do WhatsApp
com a mensagem pronta, e o erro fica registrado nos logs da Vercel com os dados do envio.
