using TrabajoHuamanga.Dominio.Interfaces;

namespace TrabajoHuamanga.Infraestructura.Adaptadores;

/// <summary>
/// Decorador que cachea las respuestas de IA para evitar llamadas repetidas a OpenRouter.
/// Si la misma descripción ya fue consultada, devuelve el resultado cacheado.
/// Patrón: Cache-Aside con TTL de 24 horas (las sugerencias de rubro no cambian).
/// </summary>
public class SugeridorRubroConCache : ISugeridorRubro
{
    private readonly ISugeridorRubro _sugeridorInterno;
    private readonly ICacheBusqueda _cache;
    private readonly TimeSpan _ttl;

    public SugeridorRubroConCache(ISugeridorRubro sugeridorInterno, ICacheBusqueda cache, TimeSpan? ttl = null)
    {
        _sugeridorInterno = sugeridorInterno;
        _cache = cache;
        _ttl = ttl ?? TimeSpan.FromHours(24);
    }

    public async Task<string> SugerirRubroAsync(string descripcionProblema)
    {
        // Normalizar la descripción para maximizar cache hits
        var claveNormalizada = descripcionProblema.Trim().ToLowerInvariant();
        var clave = $"sugerencia_ia:{claveNormalizada}";

        // 1. Intentar obtener de caché
        var cached = await _cache.ObtenerAsync<SugerenciaCache>(clave);
        if (cached != null)
            return cached.Rubro;

        // 2. Si no está en caché, llamar a OpenRouter
        var rubro = await _sugeridorInterno.SugerirRubroAsync(descripcionProblema);

        // 3. Guardar en caché por 24 horas
        await _cache.GuardarAsync(clave, new SugerenciaCache(rubro), _ttl);

        return rubro;
    }
}

/// <summary>
/// Wrapper para almacenar la sugerencia en caché (ICacheBusqueda requiere class).
/// </summary>
public class SugerenciaCache
{
    public string Rubro { get; set; }
    public SugerenciaCache() => Rubro = "";
    public SugerenciaCache(string rubro) => Rubro = rubro;
}
