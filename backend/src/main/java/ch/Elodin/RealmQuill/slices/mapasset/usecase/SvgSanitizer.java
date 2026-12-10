package ch.Elodin.RealmQuill.slices.mapasset.usecase;

import org.w3c.dom.Attr;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NamedNodeMap;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;
import org.xml.sax.SAXException;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.ParserConfigurationException;
import javax.xml.transform.OutputKeys;
import javax.xml.transform.Transformer;
import javax.xml.transform.TransformerException;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.dom.DOMSource;
import javax.xml.transform.stream.StreamResult;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Cleans an uploaded SVG. An SVG can contain JavaScript (XSS), external references and entity bombs.
 * The sanitizer parses without DTD, removes active elements and attributes and writes the file new.
 * It also gives the root element a width and height from the viewBox: without them a browser cannot size the image.
 */
public class SvgSanitizer {

    private static final String SVG_NAMESPACE = "http://www.w3.org/2000/svg";
    private static final String SVG_ROOT = "svg";
    private static final Set<String> FORBIDDEN_ELEMENTS = Set.of("script", "foreignobject", "iframe", "embed", "object",
            "audio", "video", "animate", "set", "animatemotion", "animatetransform", "handler", "listener");
    private static final Set<String> LINK_ATTRIBUTES = Set.of("href", "xlink:href", "src");
    // Only links inside the file and embedded raster pictures; no external files, no scripts.
    private static final Pattern SAFE_LINK = Pattern.compile("^(#.*|data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\\s]*)$");
    private static final Pattern DANGEROUS_VALUE = Pattern.compile("(?i)(javascript:|vbscript:|data:text/html|@import|expression\\s*\\()");
    private static final Pattern EXTERNAL_URL = Pattern.compile("(?i)url\\s*\\(\\s*+['\"]?+\\s*+(?!#)");
    private static final Pattern VIEW_BOX_SEPARATOR = Pattern.compile("[\\s,]+");
    private static final int VIEW_BOX_VALUES = 4;
    private static final int VIEW_BOX_WIDTH = 2;
    private static final int VIEW_BOX_HEIGHT = 3;

    /** Returns the cleaned file. Throws IllegalArgumentException when the content is no valid SVG. */
    public byte[] sanitize(byte[] content) {
        final Document document = parse(content);
        final Element root = document.getDocumentElement();
        if (!SVG_ROOT.equals(localName(root)) || (root.getNamespaceURI() != null && !SVG_NAMESPACE.equals(root.getNamespaceURI()))) {
            throw new IllegalArgumentException("Die Datei ist kein SVG.");
        }
        clean(root);
        addSizeFromViewBox(root);
        return write(document);
    }

    private static Document parse(byte[] content) {
        try {
            final DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            factory.setNamespaceAware(true);
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
            factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
            factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
            factory.setXIncludeAware(false);
            factory.setExpandEntityReferences(false);
            final DocumentBuilder builder = factory.newDocumentBuilder();
            // The parser writes errors to stderr by default; the exception is enough.
            builder.setErrorHandler(null);
            return builder.parse(new ByteArrayInputStream(content));
        } catch (ParserConfigurationException e) {
            throw new IllegalStateException("XML-Parser nicht konfigurierbar", e);
        } catch (SAXException | IOException e) {
            throw new IllegalArgumentException("Die SVG-Datei ist kein gültiges XML.");
        }
    }

    private static void clean(Element element) {
        removeDangerousAttributes(element);
        final List<Node> toRemove = new ArrayList<>();
        final NodeList children = element.getChildNodes();
        for (int i = 0; i < children.getLength(); ++i) {
            final Node child = children.item(i);
            if (child.getNodeType() == Node.PROCESSING_INSTRUCTION_NODE) {
                toRemove.add(child);
            } else if (child instanceof Element childElement) {
                if (FORBIDDEN_ELEMENTS.contains(localName(childElement).toLowerCase(Locale.ROOT))
                        || isDangerousStyle(childElement)) {
                    toRemove.add(child);
                } else {
                    clean(childElement);
                }
            }
        }
        toRemove.forEach(element::removeChild);
    }

    private static boolean isDangerousStyle(Element element) {
        return "style".equalsIgnoreCase(localName(element)) && isDangerousValue(element.getTextContent());
    }

    private static void removeDangerousAttributes(Element element) {
        final NamedNodeMap attributes = element.getAttributes();
        final List<Attr> toRemove = new ArrayList<>();
        for (int i = 0; i < attributes.getLength(); ++i) {
            final Attr attribute = (Attr) attributes.item(i);
            final String name = attribute.getName().toLowerCase(Locale.ROOT);
            final String value = attribute.getValue();
            final boolean eventHandler = name.startsWith("on");
            final boolean unsafeLink = LINK_ATTRIBUTES.contains(name) && !SAFE_LINK.matcher(value.strip()).matches();
            if (eventHandler || unsafeLink || isDangerousValue(value)) {
                toRemove.add(attribute);
            }
        }
        toRemove.forEach(element::removeAttributeNode);
    }

    private static boolean isDangerousValue(String value) {
        return value != null && (DANGEROUS_VALUE.matcher(value).find() || EXTERNAL_URL.matcher(value).find());
    }

    private static void addSizeFromViewBox(Element root) {
        if (!root.getAttribute("width").isBlank() && !root.getAttribute("height").isBlank()) {
            return;
        }
        final String[] viewBox = VIEW_BOX_SEPARATOR.split(root.getAttribute("viewBox").strip());
        if (viewBox.length != VIEW_BOX_VALUES) {
            throw new IllegalArgumentException("Das SVG braucht width und height oder eine viewBox.");
        }
        root.setAttribute("width", viewBox[VIEW_BOX_WIDTH]);
        root.setAttribute("height", viewBox[VIEW_BOX_HEIGHT]);
    }

    private static byte[] write(Document document) {
        try {
            final TransformerFactory factory = TransformerFactory.newInstance();
            factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");
            factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_STYLESHEET, "");
            final Transformer transformer = factory.newTransformer();
            transformer.setOutputProperty(OutputKeys.ENCODING, "UTF-8");
            final ByteArrayOutputStream output = new ByteArrayOutputStream();
            transformer.transform(new DOMSource(document), new StreamResult(output));
            return output.toByteArray();
        } catch (TransformerException e) {
            throw new IllegalStateException("SVG nicht schreibbar", e);
        }
    }

    private static String localName(Element element) {
        return element.getLocalName() != null ? element.getLocalName() : element.getTagName();
    }
}
