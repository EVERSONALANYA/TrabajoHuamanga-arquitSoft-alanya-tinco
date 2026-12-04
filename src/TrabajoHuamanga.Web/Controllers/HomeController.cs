using Microsoft.AspNetCore.Mvc;
using TrabajoHuamanga.Aplicacion.CasosDeUso.Busqueda;
using TrabajoHuamanga.Aplicacion.CasosDeUso.SugerenciaRubro;
using TrabajoHuamanga.Aplicacion.DTOs;
using TrabajoHuamanga.Dominio.Interfaces;

namespace TrabajoHuamanga.Web.Controllers;

/// <summary>
/// Controlador principal — Vista de búsqueda para el Usuario.
/// </summary>
public class HomeController : Controller
{
    private readonly BuscarProfesional _buscar;
    private readonly SugerirRubro _sugerir;
    private readonly IRubroRepository _rubros;
    private readonly IZonaRepository _zonas;

    public HomeController(
        BuscarProfesional buscar,
        SugerirRubro sugerir,
        IRubroRepository rubros,
        IZonaRepository zonas)
    {
        _buscar = buscar;
        _sugerir = sugerir;
        _rubros = rubros;
        _zonas = zonas;
    }

    public async Task<IActionResult> Index(BusquedaProfesionalDto? dto)
    {
        ViewBag.Rubros = await _rubros.ObtenerActivosAsync();
        ViewBag.Zonas = await _zonas.ObtenerActivasAsync();
        dto ??= new BusquedaProfesionalDto();
        var resultados = await _buscar.EjecutarAsync(dto);
        return View(resultados);
    }

    [HttpPost]
    public async Task<IActionResult> SugerirRubro(string descripcion)
    {
        try
        {
            var sugerencia = await _sugerir.EjecutarAsync(new SugerenciaRubroDto(descripcion));
            return Json(sugerencia);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"ERROR SugerirRubro: {ex.Message}");
            return Json(new { error = $"Error: {ex.Message}" });
        }
    }

    public IActionResult Error() => View();
}
