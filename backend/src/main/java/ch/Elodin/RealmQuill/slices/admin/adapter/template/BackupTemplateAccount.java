package ch.Elodin.RealmQuill.slices.admin.adapter.template;

import ch.Elodin.RealmQuill.slices.admin.usecase.TemplateAccount;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.TemplateCopyDTO;
import ch.Elodin.RealmQuill.slices.backup.usecase.TemplateAccountCopy;

import java.util.Optional;

/** The template account through the backup slice: export of the template, import of all parts into the account. */
public class BackupTemplateAccount implements TemplateAccount {

    private final TemplateAccountCopy copy;

    public BackupTemplateAccount(TemplateAccountCopy copy) {
        this.copy = copy;
    }

    @Override
    public Optional<String> username() {
        return copy.isConfigured() ? Optional.of(copy.templateUsername()) : Optional.empty();
    }

    @Override
    public Optional<TemplateCopyDTO> copyTo(long userId) {
        return copy.copyTo(userId).map(result -> new TemplateCopyDTO(
                result.rowsPerTable().values().stream().mapToInt(Integer::intValue).sum(), result.images(), result.skippedRows()));
    }
}
