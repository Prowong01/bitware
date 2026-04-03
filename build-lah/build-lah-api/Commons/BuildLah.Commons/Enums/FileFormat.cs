using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Commons.Enums
{
    //
    // Summary:
    //     Type of file format.
    public enum FileFormat
    {
        //
        // Summary:
        //     Microsoft Word 97 - 2003 Binary Document.
        Doc,
        //
        // Summary:
        //     Microsoft Word 97 - 2003 Binary Document or Template.
        Dot,
        //
        // Summary:
        //     Microsoft Word 2007 Document.
        Docx,
        //
        // Summary:
        //     Microsoft Word 2010 Document
        Docx2010,
        //
        // Summary:
        //     Microsoft Word 2013 Document
        Docx2013,
        //
        // Summary:
        //     Microsoft Word 2016 Document
        Docx2016,
        //
        // Summary:
        //     Microsoft Word 2019 Document
        Docx2019,
        //
        // Summary:
        //     Microsoft Word 2007 Template format.
        Dotx,
        //
        // Summary:
        //     Microsoft Word 2010 Template format.
        Dotx2010,
        //
        // Summary:
        //     Microsoft Word 2013 Template format.
        Dotx2013,
        //
        // Summary:
        //     Microsoft Word 2016 Template format.
        Dotx2016,
        //
        // Summary:
        //     Microsoft Word 2019 Template format.
        Dotx2019,
        //
        // Summary:
        //     Microsoft Word 2007 macro enabled file format.
        Docm,
        //
        // Summary:
        //     Microsoft Word 2010 macro enabled file format.
        Docm2010,
        //
        // Summary:
        //     Microsoft Word 2013 macro enabled file format.
        Docm2013,
        //
        // Summary:
        //     Microsoft Word 2016 macro enabled file format.
        Docm2016,
        //
        // Summary:
        //     Microsoft Word 2019 macro enabled file format.
        Docm2019,
        //
        // Summary:
        //     Microsoft Word 2007 macro enabled template format.
        Dotm,
        //
        // Summary:
        //     Microsoft Word 2010 macro enabled template format.
        Dotm2010,
        //
        // Summary:
        //     Microsoft Word 2013 macro enabled template format.
        Dotm2013,
        //
        // Summary:
        //     Microsoft Word 2016 macro enabled template format.
        Dotm2016,
        //
        // Summary:
        //     Microsoft Word 2019 macro enabled template format.
        Dotm2019,
        //
        // Summary:
        //     Office Open Xml
        OOXML,
        //
        // Summary:
        //     Word xml format for for word 2003
        WordML,
        //
        // Summary:
        //     Word xml format for word 2007-2013
        WordXml,
        //
        // Summary:
        //     OpenDocument format.
        Odt,
        //
        // Summary:
        //     OpenDocument Template format
        Ott,
        PDF,
        Txt,
        //
        // Summary:
        //     Rtf format
        Rtf,
        //
        // Summary:
        //     Scalable vector graphics format
        SVG,
        //
        // Summary:
        //     Xml file format.
        Xml,
        //
        // Summary:
        //     Html format.
        Html,
        //
        // Summary:
        //     XPS format
        XPS,
        //
        // Summary:
        //     EPub format
        EPub,
        //
        // Summary:
        //     The document is in the Word 6 or Word 95 format. Spire.Doc does not currently
        //     support loading such documents.
        DocPre97,
        //
        // Summary:
        //     PostScript (PS) format.
        PostScript,
        //
        // Summary:
        //     Printer Command Language (PCL) format.
        PCL,
        //
        // Summary:
        //     Open Fixed-layout Document (OFD) format.
        OFD,
        //
        // Summary:
        //     Only for Spire Online editing.
        OnlineDoc,
        //
        // Summary:
        //     Word processing system format.
        Wps,
        //
        // Summary:
        //     Word processing technician format.
        Wpt,
        //
        // Summary:
        //     Instructs Spire.Doc to recognize the format automatically.
        Auto
    }
}
