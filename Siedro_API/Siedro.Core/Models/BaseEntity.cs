using System;

namespace Siedro.Core.Models
{
    public abstract class BaseEntity : IAuditavel
    {
        public long Id { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
