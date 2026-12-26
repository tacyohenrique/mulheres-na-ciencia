export default function VoiceGameHelp({ mode }: { mode: string }) {
  const example =
    mode === "memoria"
      ? "“Vira cartas um e cinco”, depois “registrar par” ou “tentar outro par”."
      : mode === "cronologia"
        ? "“Move item três para cima”, depois “conferir sequência”."
        : mode === "taxonomia"
          ? "“Seleciona evidência um”. Escolha as evidências e diga “conferir”. Na etiqueta, use os números das opções."
          : "“Responde dois” ou o nome da cientista. Você também pode pedir “outra pista” e “próxima etapa”.";
  return (
    <details className="voice-game-help">
      <summary>Jogar com Alexa</summary>
      <p>
        Conecte a apresentação em{" "}
        <a href="/apresentacao">Apresentação com Alexa</a>. Os números da tela
        identificam as opções.
      </p>
      <p>{example}</p>
      <p>
        “Ler pergunta”, “ler alternativas”, “ler resultado” e “reiniciar jogo”
        também estão disponíveis.
      </p>
    </details>
  );
}
