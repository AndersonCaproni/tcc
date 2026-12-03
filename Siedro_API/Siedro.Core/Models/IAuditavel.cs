using System;

namespace Siedro.Core.Models
{
    public interface IAuditavel
    {
        DateTime CreatedAt { get; set; }
        DateTime UpdatedAt { get; set; }
    }
}
