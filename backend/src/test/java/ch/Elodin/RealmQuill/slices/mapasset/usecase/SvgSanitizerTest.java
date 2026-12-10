package ch.Elodin.RealmQuill.slices.mapasset.usecase;

import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SvgSanitizerTest {

    private final SvgSanitizer sanitizer = new SvgSanitizer();

    @Test
    void removesScriptsEventHandlersAndExternalLinks() {
        final String result = clean("""
                <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="10" height="10" onload="alert(1)">
                  <script>alert(2)</script>
                  <foreignObject><div>x</div></foreignObject>
                  <a href="javascript:alert(3)"><rect width="5" height="5" onclick="alert(4)"/></a>
                  <image xlink:href="https://example.org/track.png" width="1" height="1"/>
                  <set attributeName="href" to="javascript:alert(5)"/>
                </svg>""");

        assertThat(result).doesNotContain("alert", "script", "foreignObject", "example.org", "onload", "onclick");
        assertThat(result).contains("<rect");
    }

    @Test
    void keepsInternalReferencesAndEmbeddedPictures() {
        final String result = clean("""
                <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="10" height="10">
                  <defs><radialGradient id="g"><stop offset="0"/></radialGradient></defs>
                  <circle r="4" fill="url(#g)" style="fill: url('#g')"/>
                  <use xlink:href="#g"/>
                  <image href="data:image/png;base64,iVBORw0KGgo=" width="1" height="1"/>
                </svg>""");

        assertThat(result).contains("url(#g)", "url('#g')", "xlink:href=\"#g\"", "data:image/png;base64");
    }

    @Test
    void removesStyleWithImportAndExternalUrls() {
        final String result = clean("""
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">
                  <style>@import url(https://example.org/x.css);</style>
                  <rect width="1" height="1" style="fill: url(https://example.org/x.svg#p)"/>
                </svg>""");

        assertThat(result).doesNotContain("example.org", "@import");
    }

    @Test
    void refusesDoctypeAndEntities() {
        assertThatThrownBy(() -> clean("""
                <?xml version="1.0"?>
                <!DOCTYPE svg [<!ENTITY a "aaaaaaaaaa">]>
                <svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><text>&a;</text></svg>"""))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void refusesOtherXml() {
        assertThatThrownBy(() -> clean("<html><svg/></html>")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> clean("<svg")).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void addsSizeFromViewBox() {
        final String result = clean("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 32\"/>");

        assertThat(result).contains("width=\"64\"", "height=\"32\"");
    }

    @Test
    void refusesSvgWithoutAnySize() {
        assertThatThrownBy(() -> clean("<svg xmlns=\"http://www.w3.org/2000/svg\"/>"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private String clean(String svg) {
        return new String(sanitizer.sanitize(svg.getBytes(StandardCharsets.UTF_8)), StandardCharsets.UTF_8);
    }
}
