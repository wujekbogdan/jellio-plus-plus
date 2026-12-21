using System.Collections.Generic;

namespace Jellyfin.Plugin.Jellio.Streams;

/// <summary>
/// The query parameters of the Jellyfin <c>stream</c> request that serves a media source's original file.
/// </summary>
/// <remarks>
/// <c>static=true</c> makes Jellyfin send the file as it is, with every audio and subtitle track and with range requests for seeking.
/// The player then switches tracks itself, which an HLS entry cannot offer because Jellyfin muxes one audio track into it.
/// </remarks>
public static class OriginalFileStreamQuery
{
    public static IReadOnlyList<KeyValuePair<string, string?>> For(string mediaSourceId, string authToken) =>
    [
        new("static", "true"),
        new("mediaSourceId", mediaSourceId),
        new("ApiKey", authToken),
    ];
}
