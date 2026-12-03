namespace Siedro.Core.DTOs
{
    public class InlineImage
    {
        public string ContentId { get; set; }
        public string FilePath { get; set; }
        public string MimeType { get; set; }

        public InlineImage(string contentId, string filePath, string mimeType = "image/png")
        {
            ContentId = contentId;
            FilePath = filePath;
            MimeType = mimeType;
        }
    }
}
