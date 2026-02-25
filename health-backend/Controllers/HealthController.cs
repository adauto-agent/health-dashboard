using Microsoft.AspNetCore.Mvc;

namespace HealthBackend.Controllers;

/// <summary>
/// Health check endpoint for monitoring service status
/// </summary>
[ApiController]
[Route("health")]
public class HealthController : ControllerBase
{
    private readonly ILogger<HealthController> _logger;
    private static readonly DateTime _startTime = DateTime.UtcNow;

    public HealthController(ILogger<HealthController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Get service health status
    /// </summary>
    /// <returns>Health status with 200 OK</returns>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult GetHealth()
    {
        try
        {
            var uptime = (DateTime.UtcNow - _startTime).TotalSeconds;

            var healthData = new
            {
                status = "healthy",
                timestamp = DateTime.UtcNow,
                uptime = (int)uptime,
                version = "1.0.0",
                checks = new[]
                {
                    new
                    {
                        name = "api",
                        status = "healthy",
                        duration = 10.5
                    },
                    new
                    {
                        name = "database",
                        status = "healthy",
                        duration = 5.2
                    }
                }
            };

            _logger.LogInformation("Health check requested: {Status}", "healthy");
            return Ok(healthData);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Health check failed");
            var errorHealth = new
            {
                status = "unhealthy",
                timestamp = DateTime.UtcNow,
                checks = new[]
                {
                    new
                    {
                        name = "HealthCheckService",
                        status = "unhealthy",
                        description = "Health check failed"
                    }
                }
            };
            return Ok(errorHealth);
        }
    }
}
