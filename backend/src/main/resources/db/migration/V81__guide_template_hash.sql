-- The guide follows the template of the application (resource folder guide/) at every start:
-- missing pages are added, pages nobody changed in the application take the new text.
-- template_hash: SHA-256 of the template text the page was last taken from (line ends as LF);
-- the page is unchanged while the hash of its text is still this hash. NULL: written in the application.
ALTER TABLE guide_page ADD COLUMN template_hash CHAR(64) NULL;

-- Pages of the first fill (V77) still have a text of the first template: they are unchanged.
-- The list holds the hashes of the 30 template pages of that time.
UPDATE guide_page
SET template_hash = SHA2(REPLACE(content, CHAR(13, 10 USING utf8mb4), CHAR(10 USING utf8mb4)), 256)
WHERE SHA2(REPLACE(content, CHAR(13, 10 USING utf8mb4), CHAR(10 USING utf8mb4)), 256) IN (
    '02523215d83cb871ea75d5524b2c40d421ebb7a2cb80d61f00441cb5fc44f210',
    '0da96a7dfdd6090424c581f3f439bd62635b0c271fa63322c2293596ac546fc4',
    '1591c0c364292e9a8343e7b36492911a3c82f4fb03ccc6abf54be7f137cbab60',
    '167ab6e23d890237b89c71d4d9b9bf2c454a972ab8d87af562b4859f63172f08',
    '1997a4ae43bcb861a717c708949b7143356a1b8ef4c07b999f3dff41a672be7f',
    '1fc58c34445d8875141eacdd93023317b2101b0bf7a3b7b27cbbfcfee5e7024f',
    '25f84d710c4f3ce12c9715763eecb511a6dc6cb2b6787c4376902bf7f5961afe',
    '3219d8253945df82927dfc5eadf32c94ddfe0d0964c4557c4d0479996e564231',
    '3951e98a011179ee3e34dea64da81d4c6540a86d60e2d7d4208f7d8e37d52e6e',
    '3a1fb83b3656fcaf616bb72e438e159d2c5dda8345b853fe1e816edd10544395',
    '4f213dafc02f9c972a21b36b952db6b06ca2dd305bd0d9cff0867246954bc2cd',
    '4f3ae7df45984aa39a55fbaf68ad13343fb5e8ed3139ea2485b919f25b12e9fe',
    '5a1e586a3878d4520b76458b8f35c7531c985e2651dd82182e0dbde5a2618bd6',
    '5fd39a2639c8cdd8742eb90e834ce60f3ea466ae91ba9cac8f05331dd95b885e',
    '650a1e96c3de70abe1b262774cadbda03beea9e544650b347f7913113394c7a5',
    '675035fbec611058bf6bd9439cba7dd0208658e31d8177b5a2f291c1ff09074d',
    '6d5fd0756d2afb3a5c8e4ccfaa0a88e94cdf4d4e6020c66f3738836dac553cfc',
    '77b84dbbff4b9e472fcfee3eb7c191941b6e89e095be651b3c4e66071db96258',
    '7a6e2a381b1e18cabf4a8e29e091417a1ff9208e4783f8b61c568110b6de201c',
    '7ad3ee8bf491906c4885aafad5a28e5ce6323b69607a4b3f876f9284f57906cd',
    '89434dfe5c6b12fafa7c674b8d42309a56a66dca2a341353d9d87d4373a5d45c',
    'bf57e29dba7c29b99a81fb28534dd66aa8822be12cb8f7f39b664ae4575c12b6',
    'c3bf739944a0e75a6d4547a067d3f201391b15b43d034e14448d3c8a5568b7c0',
    'c74c16517b267d91439d269e74313f0aba679e359bc84ce5e9c09f65971a27a9',
    'cbc09b6eb32fccbe44864fa78697f6341cd0690105ccd0a59bd1e2444fef1aee',
    'db4d3d7e8e45383ebbf1d0fe7e6b77377b0f75fe43d2d32d30c30ce4fbdd1291',
    'eae2202a7018d63f2c0d2326167df51027ad7c1e7a67df472e36f123e21d7e91',
    'f19c2752e34dd9ca4dac99a8f2ae3b0ea8e47f677e0aeb088a7fd6a01c0be63d',
    'fda8ca9d7e20a2805e690b9c1dca1e15f0ba09edebadf995f5ec12b2b34252f3',
    'ff1cf18ee0489f67d45a092b835285d40633aef2565811fa50ae72407dbd8361'
);
