const NBSP = " ";

/** Nome inteiro, sem quebra interna (para frases como "a janela abre em …"). Nomes muito longos ainda podem quebrar. */
export const keepWhole = (name: string) => (name.length <= 26 ? name.replace(/ /g, NBSP) : glue(name));

/** Em títulos: o conectivo ("e", "and", "de", "do") fica colado à palavra seguinte, nunca pendurado no fim da linha. */
export const glue = (name: string) => name.replace(/ (e|and|de|do|da|of) /g, ` $1${NBSP}`);
