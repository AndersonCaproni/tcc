using System;

namespace Siedro.Core.Models
{
    public class HistoricoResposta : IAuditavel
    {
        public long Id { get; set; }
        public long UsuarioId { get; set; }
        public long PerguntaId { get; set; }
        public string RespostaDada { get; set; }
        public bool Correta { get; set; }
        public decimal PontuacaoObtida { get; set; }
        public string FeedbackIA { get; set; }
        
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public Usuario Usuario { get; set; }
        public Pergunta Pergunta { get; set; }
    }
}
