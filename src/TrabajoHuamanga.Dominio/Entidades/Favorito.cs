namespace TrabajoHuamanga.Dominio.Entidades;

public class Favorito
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UsuarioId { get; set; }
    public Guid ProfesionalId { get; set; }
    public DateTime FechaAgregado { get; set; } = DateTime.UtcNow;

    public Usuario Usuario { get; set; } = null!;
    public Profesional Profesional { get; set; } = null!;
}
