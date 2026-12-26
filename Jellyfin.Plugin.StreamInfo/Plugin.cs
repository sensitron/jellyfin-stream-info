using System;
using System.Collections.Generic;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;

namespace Jellyfin.Plugin.StreamInfo;

/// <summary>
/// Liefert nur die Dashboard-Seite aus: keine eigenen Endpunkte, keine Einstellungen.
/// Die generische Basisklasse ist trotzdem nötig: nur sie setzt Version und Assembly-Pfad,
/// ohne die der Server das Plugin beim Laden als "Malfunctioned" abschaltet.
/// </summary>
public class Plugin : BasePlugin<BasePluginConfiguration>, IHasWebPages
{
    /// <summary>
    /// Initializes a new instance of the <see cref="Plugin"/> class.
    /// </summary>
    /// <param name="applicationPaths">Pfade des Servers.</param>
    /// <param name="xmlSerializer">Serializer des Servers.</param>
    public Plugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer)
        : base(applicationPaths, xmlSerializer)
    {
    }

    /// <inheritdoc />
    public override string Name => "StreamInfo";

    /// <inheritdoc />
    public override Guid Id => new("7b0f2a52-3c4e-4d0b-9a57-2f6a1c8e9d41");

    /// <inheritdoc />
    public override string Description => "Shows in the dashboard what every active playback is really doing.";

    /// <inheritdoc />
    public IEnumerable<PluginPageInfo> GetPages()
    {
        var ns = typeof(Plugin).Namespace;
        yield return new PluginPageInfo
        {
            Name = "StreamInfo",
            DisplayName = "Stream Info",
            EmbeddedResourcePath = ns + ".Web.streamInfo.html",
            EnableInMainMenu = true,
            MenuIcon = "speed"
        };

        // Von der Seite per data-controller als ES-Modul geladen.
        yield return new PluginPageInfo
        {
            Name = "StreamInfoJs",
            EmbeddedResourcePath = ns + ".Web.streamInfo.js"
        };
    }
}
