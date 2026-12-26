/**
 * Documentação Swagger do módulo Watch.
 */
export const WATCH_SWAGGER = {
  batchMarkSeasons: {
    operation: {
      summary: 'Marcar várias temporadas como assistidas de uma vez',
      description:
        'Recebe uma lista de UUIDs internos de temporadas e marca todos os seus episódios como assistidos em uma única operação atômica. Episódios já assistidos são ignorados. Atualiza o status de assinatura da série automaticamente.',
    },
    responses: {
      201: 'Temporadas marcadas. Retorna a quantidade de registros criados.',
      401: 'Não autenticado.',
    },
  },
  batchMarkEpisodes: {
    operation: {
      summary: 'Marcar vários episódios como assistidos de uma vez',
      description:
        'Recebe uma lista de UUIDs internos de episódios e os marca como assistidos em uma única operação atômica. Episódios já assistidos são ignorados. Atualiza o status de assinatura da série automaticamente.',
    },
    responses: {
      201: 'Episódios marcados. Retorna a quantidade de registros criados.',
      401: 'Não autenticado.',
    },
  },
  toggleEpisode: {
    operation: {
      summary: 'Marcar/desmarcar episódio como assistido',
      description:
        'Alterna o estado de assistido de um episódio pelo seu UUID interno. Se já foi assistido, remove o registro; caso contrário, cria um novo WatchProgress.',
    },
    responses: {
      201: 'Estado alternado. Retorna o novo estado (watched: true/false).',
      401: 'Não autenticado.',
      404: 'Episódio não encontrado.',
    },
  },
  markSeasonWatched: {
    operation: {
      summary: 'Marcar temporada inteira como assistida',
      description:
        'Marca todos os episódios de uma temporada como assistidos de uma só vez.',
    },
    responses: {
      201: 'Episódios marcados. Retorna a quantidade de episódios afetados.',
      401: 'Não autenticado.',
      404: 'Temporada não encontrada.',
    },
  },
  unmarkSeasonWatched: {
    operation: {
      summary: 'Desmarcar temporada inteira como assistida',
      description:
        'Remove o registro de assistido de todos os episódios de uma temporada de uma só vez.',
    },
    responses: {
      200: 'Episódios desmarcados. Retorna a quantidade de registros removidos.',
      401: 'Não autenticado.',
      404: 'Temporada não encontrada.',
    },
  },
  getShowProgress: {
    operation: {
      summary: 'Progresso de uma série',
      description:
        'Retorna quantos episódios foram assistidos por temporada e o total geral da série. Identificado pelo UUID interno da série (não o tmdbId).',
    },
    responses: {
      200: 'Progresso por temporada com totais assistidos e disponíveis.',
      401: 'Não autenticado.',
    },
  },
  getMovieStatus: {
    operation: {
      summary: 'Status do filme na lista do usuário',
      description:
        'Retorna o status atual (WATCHLIST, WATCHED ou null) e a data em que foi marcado como assistido, se houver.',
    },
    responses: {
      200: '{ status: "WATCHLIST" | "WATCHED" | null, watchedAt: string | null }',
      401: 'Não autenticado.',
    },
  },
  removeFromList: {
    operation: {
      summary: 'Remover filme da lista do usuário',
      description:
        'Remove completamente o registro MovieWatch do usuário para o filme informado, independentemente do status atual (WATCHLIST ou WATCHED).',
    },
    responses: {
      200: 'Filme removido da lista.',
      401: 'Não autenticado.',
      404: 'Registro não encontrado.',
    },
  },
  toggleMovie: {
    operation: {
      summary: 'Marcar/desmarcar filme como assistido',
      description:
        'Alterna o estado de assistido de um filme pelo seu UUID interno. Se já estava assistido, reverte para WATCHLIST; caso contrário, marca como WATCHED e registra watchedAt.',
    },
    responses: {
      201: 'Estado alternado. Retorna o novo status do filme.',
      401: 'Não autenticado.',
      404: 'Filme não encontrado.',
    },
  },
  addToWatchlist: {
    operation: {
      summary: 'Adicionar filme à watchlist',
      description:
        'Adiciona um filme à lista "quero assistir" (status WATCHLIST). Se o filme já existir em qualquer status, atualiza para WATCHLIST.',
    },
    responses: {
      201: 'Filme adicionado à watchlist.',
      401: 'Não autenticado.',
      404: 'Filme não encontrado.',
    },
  },
  getStats: {
    operation: {
      summary: 'Estatísticas do usuário',
      description:
        'Retorna o total de episódios assistidos, filmes assistidos, tempo total (séries + filmes), tempo somente de séries e tempo somente de filmes, todos em minutos.',
    },
    responses: {
      200: 'Estatísticas: totalEpisodesWatched, totalMoviesWatched, totalMinutesWatched, seriesMinutesWatched, moviesMinutesWatched.',
      401: 'Não autenticado.',
    },
  },
  getUserMovies: {
    operation: {
      summary: 'Filmes do usuário',
      description:
        'Retorna todos os filmes que o usuário marcou como assistido (WATCHED) ou adicionou à watchlist (WATCHLIST), com dados do filme e status. Ordenado por atualização mais recente.',
    },
    responses: {
      200: 'Array de { status, watchedAt, movie } ordenado por updatedAt desc.',
      401: 'Não autenticado.',
    },
  },
  getUserSubscriptions: {
    operation: {
      summary: 'Séries do usuário',
      description:
        'Retorna todas as séries que o usuário acompanha (qualquer status de UserShowSubscription), com dados da série e status. Ordenado por atualização mais recente.',
    },
    responses: {
      200: 'Array de { status, show } ordenado por updatedAt desc.',
      401: 'Não autenticado.',
    },
  },
  getShowSubscriptionStatus: {
    operation: {
      summary: 'Status da assinatura de uma série',
      description:
        'Retorna o status atual da assinatura do usuário para a série informada, ou null se não houver assinatura.',
    },
    responses: {
      200: '{ status: ShowSubscriptionStatus | null }',
      401: 'Não autenticado.',
    },
  },
  upsertShowSubscription: {
    operation: {
      summary: 'Adicionar ou atualizar assinatura de série',
      description:
        'Cria ou atualiza o status de acompanhamento de uma série pelo ID do TMDB (WATCHING, REWATCHING, PAUSED, STOPPED, PLAN_TO_WATCH, NOT_WATCHING_FOR_A_WHILE). A série é sincronizada automaticamente com o TMDB se necessário.',
    },
    responses: {
      201: 'Assinatura criada ou atualizada.',
      401: 'Não autenticado.',
    },
  },
  removeShowSubscription: {
    operation: {
      summary: 'Remover assinatura de série',
      description:
        'Remove completamente a assinatura do usuário para a série informada.',
    },
    responses: {
      200: 'Assinatura removida.',
      401: 'Não autenticado.',
      404: 'Assinatura não encontrada.',
    },
  },
  getRecentlyWatched: {
    operation: {
      summary: 'Visto por último',
      description:
        'Retorna os itens assistidos mais recentemente pelo usuário, combinando episódios de séries e filmes marcados como assistidos, ordenados da atividade mais recente para a mais antiga. Cada item indica o tipo ("show" ou "movie") e os dados do conteúdo.',
    },
    responses: {
      200: 'Array de itens recentes: { type: "show" | "movie", watchedAt, show? | movie? }',
      401: 'Não autenticado.',
    },
  },
  getSubscriptionsWithProgress: {
    operation: {
      summary: 'Assinaturas com progresso',
      description:
        'Retorna todas as séries que o usuário acompanha, com o status da assinatura e o progresso de episódios assistidos (totalWatched / totalEpisodes). Usado para separar séries iniciadas de não iniciadas na aba "Minha Lista".',
    },
    responses: {
      200: 'Array de { status, show, progress: { totalWatched, totalEpisodes } }',
      401: 'Não autenticado.',
    },
  },
  addByTmdb: {
    operation: {
      summary: 'Adicionar filme ou série à lista pelo ID do TMDB',
      description:
        'Faz o upsert do item no banco (se necessário) e o adiciona à lista do usuário. Para filmes usa status WATCHLIST; para séries usa PLAN_TO_WATCH.',
    },
    responses: {
      201: 'Item adicionado à lista.',
      401: 'Não autenticado.',
    },
  },
  removeByTmdb: {
    operation: {
      summary: 'Remover filme ou série da lista pelo ID do TMDB',
      description:
        'Remove o item da lista do usuário identificado pelo tmdbId e tipo (movie ou show).',
    },
    responses: {
      200: 'Item removido.',
      401: 'Não autenticado.',
    },
  },
  statusByTmdb: {
    operation: {
      summary: 'Verificar se filme ou série está na lista pelo ID do TMDB',
      description:
        'Retorna { onList: boolean } indicando se o item já está na lista do usuário.',
    },
    responses: {
      200: '{ onList: boolean }',
      401: 'Não autenticado.',
    },
  },
  batchStatus: {
    operation: {
      summary: 'Verificar status de vários itens de uma vez',
      description:
        'Recebe um array de { tmdbId, type } e retorna um objeto com chave "type-tmdbId" e valor boolean indicando se cada item está na lista do usuário. Usa duas queries ao banco independente da quantidade de itens.',
    },
    responses: {
      200: 'Record<string, boolean> com chaves no formato "movie-123" ou "show-456".',
      401: 'Não autenticado.',
    },
  },
  rewatchMovie: {
    operation: {
      summary: 'Marcar filme como reassistido',
      description: 'Incrementa o contador de reassistidos (rewatchCount) de um filme já assistido.',
    },
    responses: {
      201: 'Contador incrementado. Retorna o novo valor de rewatchCount.',
      401: 'Não autenticado.',
      404: 'Filme não encontrado ou não está como WATCHED.',
    },
  },
  rewatchMovieDecrement: {
    operation: {
      summary: 'Decrementar contador de reassistidos de filme',
      description: 'Decrementa em 1 o contador de reassistidos (rewatchCount) de um filme. O contador não vai abaixo de zero.',
    },
    responses: {
      201: 'Contador decrementado. Retorna o novo valor de rewatchCount.',
      401: 'Não autenticado.',
      404: 'Filme não encontrado ou não está como WATCHED.',
    },
  },
  rewatchEpisode: {
    operation: {
      summary: 'Marcar episódio como reassistido',
      description:
        'Incrementa o contador de reassistidos (rewatchCount) de um episódio já assistido. O episódio deve ter sido assistido previamente.',
    },
    responses: {
      201: 'Contador incrementado. Retorna o novo valor de rewatchCount.',
      401: 'Não autenticado.',
      404: 'Episódio não encontrado ou não assistido.',
    },
  },
  rewatchEpisodeDecrement: {
    operation: {
      summary: 'Decrementar contador de reassistidos',
      description:
        'Decrementa em 1 o contador de reassistidos (rewatchCount) de um episódio. O contador não vai abaixo de zero.',
    },
    responses: {
      201: 'Contador decrementado. Retorna o novo valor de rewatchCount.',
      401: 'Não autenticado.',
      404: 'Episódio não encontrado ou não assistido.',
    },
  },
  unwatchEpisode: {
    operation: {
      summary: 'Desmarcar episódio como assistido',
      description:
        'Remove o registro de WatchProgress do episódio, zerando completamente o histórico de visualizações (incluindo rewatchCount).',
    },
    responses: {
      200: 'Episódio desmarcado. Retorna watched: false.',
      401: 'Não autenticado.',
      404: 'Episódio não encontrado.',
    },
  },
} as const;
