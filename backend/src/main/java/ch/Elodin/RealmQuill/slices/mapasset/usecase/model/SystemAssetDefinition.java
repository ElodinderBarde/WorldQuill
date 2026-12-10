package ch.Elodin.RealmQuill.slices.mapasset.usecase.model;

/** One entry of the manifest of the system assets: stable key, data and file name in the resources. */
public record SystemAssetDefinition(String key, String file, AssetDataRequest data) {
}
