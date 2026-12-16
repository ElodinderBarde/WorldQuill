package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.usecase.model.TemplateCopyDTO;

import java.util.Optional;

/** Port: the template account (start data of new accounts) and its copy into an account. */
public interface TemplateAccount {

    /** User name of the template account; empty when none is configured. */
    Optional<String> username();

    /** Adds the data of the template to the account (merge); empty when the template account does not exist. */
    Optional<TemplateCopyDTO> copyTo(long userId);
}
