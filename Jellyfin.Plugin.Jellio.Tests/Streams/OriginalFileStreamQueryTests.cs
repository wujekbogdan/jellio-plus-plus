using System.Linq;
using Jellyfin.Plugin.Jellio.Streams;

namespace Jellyfin.Plugin.Jellio.Tests.Streams;

public class OriginalFileStreamQueryTests
{
    [Fact]
    public void For_RequestsTheStaticFileOfTheSource()
    {
        var query = OriginalFileStreamQuery.For(mediaSourceId: "source-id", authToken: "token");

        Assert.Equal(
            [
                ("static", "true"),
                ("mediaSourceId", "source-id"),
                ("ApiKey", "token"),
            ],
            query.Select(parameter => (parameter.Key, parameter.Value)));
    }
}
