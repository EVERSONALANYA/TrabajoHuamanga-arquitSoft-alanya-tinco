using System.Net.Http.Json;
using System.Text.Json;
using TrabajoHuamanga.Dominio.Interfaces;

namespace TrabajoHuamanga.Infraestructura.Adaptadores;

public class SugeridorRubroOpenRouter : ISugeridorRubro
{
    private readonly HttpClient _http;
    private readonly string _apiKey;
    private readonly string _model;

    public SugeridorRubroOpenRouter(HttpClient http, string apiKey, string model = "meta-llama/llama-4-scout")
    {
        _http = http;
        _apiKey = apiKey;
        _model = model;
    }

    public async Task<string> SugerirRubroAsync(string descripcionProblema)
    {
        if (string.IsNullOrWhiteSpace(_apiKey))
            throw new InvalidOperationException("La API Key de OpenRouter no está configurada.");

        var request = new
        {
            model = _model,
            messages = new[]
            {
                new
                {
                    role = "system",
                    content = "Clasifica la necesidad del usuario en UN solo rubro de esta lista para Huamanga, Ayacucho, Perú. " +
"Responde ÚNICAMENTE con el nombre exacto del rubro, sin explicación ni puntuación extra.\n\n" +
"RUBROS DISPONIBLES:\n" +
"- Electricista: luz, cables, tomacorriente, cortocircuito, instalación eléctrica, medidor\n" +
"- Gasfitero: caños, tuberías, agua, desagüe, inodoro, lavadero, terma, grifo\n" +
"- Albanil: pared, construcción, tarrajeo, columna, cimiento, piso, ladrillo\n" +
"- Pintor: pintar, pintura, brocha, fachada, interiores, acabados\n" +
"- Carpintero: madera, mueble, puerta, closet, estante, mesa, silla\n" +
"- Cerrajero: cerradura, llave, chapa, candado, puerta trabada\n" +
"- Tutor academico: clases, tareas, matemáticas, estudios, examen, universidad\n" +
"- Tecnico en computadoras: PC, laptop, virus, internet, impresora, formatear, Windows\n" +
"- Soldador: fierro, metal, reja, portón, soldadura, herrería\n" +
"- Jardinero: jardín, plantas, césped, poda, árboles, macetas\n" +
"- Mecanico: carro, auto, moto, motor, frenos, llanta, aceite, vehículo\n" +
"- Peluquero: corte de cabello, peinado, tinte, estilista, barbería\n" +
"- Costurera: ropa, coser, arreglo, vestido, pantalón, tela, confección\n" +
"- Fotografo: fotos, evento, sesión fotográfica, boda, quinceañero, retrato\n" +
"- Chef a domicilio: cocina, comida, catering, almuerzo, evento, banquete\n" +
"- Limpieza: limpiar, hogar, oficina, desinfección, lavado\n" +
"- Mudanza: mudar, transporte, muebles, carga, traslado\n" +
"- Tecnico celulares: celular, teléfono, pantalla rota, tablet, smartphone\n" +
"- Enfermera a domicilio: cuidado, inyección, suero, paciente, adulto mayor\n" +
"- Abogado: demanda, juicio, contrato, trámite legal, denuncia, herencia\n" +
"- Programador: software, aplicación, página web, sistema, app, código\n" +
"- Administrador: gestión, empresa, negocio, trámites, administración\n" +
"- Contador: contabilidad, impuestos, SUNAT, factura, finanzas, declaración\n" +
"- Disenador grafico: logo, afiche, banner, diseño, publicidad, flyer\n" +
"- Community Manager: redes sociales, Facebook, Instagram, marketing, TikTok\n" +
"- Arquitecto: plano, diseño de casa, construcción, remodelación, proyecto\n" +
"- Ingeniero civil: obra, supervisión, estructura, edificio, puente\n" +
"- Profesor particular: enseñar, clases a domicilio, escolar, primaria, secundaria\n" +
"- Veterinario: mascota, perro, gato, animal, vacuna, desparasitar\n" +
"- Nutricionista: alimentación, dieta, nutrición, bajar de peso, comer sano, salud alimentaria"

                },
                new
                {
                    role = "user",
                    content = descripcionProblema
                }
            },
            max_tokens = 50,
            temperature = 0.1
        };

        using var httpRequest = new HttpRequestMessage(HttpMethod.Post, "https://openrouter.ai/api/v1/chat/completions");
        httpRequest.Headers.Add("Authorization", $"Bearer {_apiKey}");
        httpRequest.Content = JsonContent.Create(request);

        var response = await _http.SendAsync(httpRequest);

        if (!response.IsSuccessStatusCode)
        {
            var errorBody = await response.Content.ReadAsStringAsync();
            throw new HttpRequestException($"OpenRouter respondió con {response.StatusCode}: {errorBody}");
        }

        var json = await response.Content.ReadFromJsonAsync<JsonElement>();
        var rubro = json.GetProperty("choices")[0]
            .GetProperty("message")
            .GetProperty("content")
            .GetString() ?? "Electricista";

        return rubro.Trim();
    }
}
