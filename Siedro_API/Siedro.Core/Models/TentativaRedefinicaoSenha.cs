using System.ComponentModel.DataAnnotations;

namespace Siedro.Core.Models
{
    public class TentativaRedefinicaoSenha : BaseEntity
    {
        [MaxLength(255)]
        public string Email { get; set; }
    }
}
