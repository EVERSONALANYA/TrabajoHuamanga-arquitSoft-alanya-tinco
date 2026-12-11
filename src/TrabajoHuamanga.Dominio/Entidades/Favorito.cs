namespace TrabajoHuamanga.Dominio.Entidades;

public class Favorito
{
    public int Id { get; set; }
    public int UsuarioId { get; set; }
    public int ProfesionalId { get; set; }
    public DateTime FechaAgregado { get; set; } = DateTime.UtcNow;

    public Usuario Usuario { get; set; } = null!;
    public Profesional Profesional { get; set; } = null!;
}
