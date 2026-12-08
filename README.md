# Nutrition Max

App de dieta: você joga no prato o que comeu (escrevendo do seu jeito, buscando ou lendo o código de barras), acompanha calorias, proteína, água e peso, e sobe de nível cumprindo missões. Os dados ficam no Supabase e cada pessoa só vê os próprios.

## Configurar

1. No Supabase, rode `supabase/schema.sql` no SQL Editor.
2. Preencha `config.js` com a URL do projeto e a chave publicável (anon).
3. Publique a função que cria a conta sem depender de e-mail: `supabase functions deploy cadastro`.
4. Em Authentication > URL Configuration, coloque o endereço do GitHub Pages em Redirect URLs (o projeto é o mesmo do Minhas Finanças).
5. Ative o GitHub Pages (Settings > Pages > branch `main`, pasta raiz).

Os valores nutricionais vêm da Tabela Brasileira de Composição de Alimentos (TACO 4ª ed., NEPA/UNICAMP). O que a TACO não tem vem do USDA ou da média de rótulos, com a fonte marcada em `js/alimentos.js`.

O workflow `keepalive` faz uma consulta a cada 3 dias para o projeto gratuito não ser pausado.
