package ch.Elodin.RealmQuill.slices.map.usecase;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** File storage for unit tests. */
public class InMemoryMapFileStorage implements MapFileStorage {

    private final Map<String, byte[]> files = new HashMap<>();
    private int nextKey = 1;

    @Override
    public String store(byte[] content, String extension) {
        final String key = "file-" + nextKey++ + "." + extension;
        files.put(key, content.clone());
        return key;
    }

    @Override
    public Optional<byte[]> load(String key) {
        return Optional.ofNullable(files.get(key)).map(byte[]::clone);
    }

    @Override
    public void delete(String key) {
        files.remove(key);
    }

    public int size() {
        return files.size();
    }

    public boolean contains(String key) {
        return files.containsKey(key);
    }
}
