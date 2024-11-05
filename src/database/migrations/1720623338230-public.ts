import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1720623338230 implements MigrationInterface {
  name = 'Public1720623338230';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        CREATE INDEX "IDX_50edce2ca98cee788f870831da" ON "company_contacts" ("company_id")
    `);
    await queryRunner.query(`
            CREATE INDEX "IDX_12b2775ccaf8767e3232378aac" ON "company_addresses" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_c4c1d61aa6468554c7920a5d9d" ON "company_verification" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_6af9b4d4122e41a597ad8d39c0" ON "user_role_companies" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9ca0b3d3c1dcd9aa78959f7e01" ON "user_role_companies" ("role_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_91ce7f02f0a96806b636b4dd40" ON "user_role_companies" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ef1a1915f99bcf7a87049f7449" ON "user_details" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_335e21c004f112a4d47038c771" ON "user_rating_stats" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9e768a6aa98e050ab4edc06a93" ON "user_rating_stats" ("rating_attribute_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_06904389ee393c1e3fe56e2709" ON "user_review_ratings" ("review_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_6e1ce7bdd205f592f4891a1d6b" ON "user_review_ratings" ("rating_attribute_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_45b284f6ff4be100a25480f154" ON "user_reviews" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_743cfee6046bb53196a1c61929" ON "user_reviews" ("vendor_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_88d08ddf84bcc888df96f35f70" ON "user_reviews" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7a5100ce0548ef27a6f1533a5c" ON "user_addresses" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3d40c1993bffba775f0ffad0ca" ON "user_verification" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_59ed1b18d3a243accc6d0003ac" ON "category_images" ("category_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_4f166bb8c2bfcef2498d97b406" ON "product_images" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ce7248d5d38f0333de958f6409" ON "product_info_sections" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7baeff00cd7879452924022823" ON "product_docs" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3b7d4f4ba31397c662bb1edb7a" ON "product_rating_stats" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_df81139d2bacff3ced103d6e19" ON "product_rating_stats" ("rating_attribute_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_8306941b81cb5be7d521bdc083" ON "product_reviews" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_1d3fbb451c2b63d0a763f3ff5b" ON "product_reviews" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_26354d574280cc5b56f3a2d19a" ON "product_reviews" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_82d6cbfb203868fc18417d238d" ON "product_reviews" ("parent_review_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_6d30d1b37c234ba19bf8a58eac" ON "product_price_options" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3c4f64b0efb6b9c24881d5e9d7" ON "product_custom_prices" ("price_option_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ade1363fca4505ad29e2e23755" ON "product_custom_prices" ("schedule_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_0a9812942542b75d849d915e71" ON "product_schedule" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_c09a95bffa6559e7db1e9548cf" ON "product_referrals" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_27d166edd89dc5f86eaff75ce5" ON "product_referrals" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_730d0e87f5481ceb3cbb7b00a4" ON "product_refund_policy" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_b417f1726f6ccafb18730adffb" ON "products" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9a5f6868c96e0069e699f33e12" ON "products" ("category_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_edc39bbee91705bb35b45d3dbc" ON "product_service_locations" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_0803a02a8bf9997c8a5192da74" ON "product_service_locations" ("service_location_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7e565bb04022376bf27ad10fc0" ON "company_bank_accounts" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_88f90b1b9c635c14271e509cec" ON "certificates" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_529786c23a097d1983bda57022" ON "certificates" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_e9f0a2a3ffeb5de8e5fb0e9a8a" ON "training_images" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ffe3369bece3a480d37ee66905" ON "training_info_sections" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_85f8a98ff8db1eabd8bde60141" ON "training_docs" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_e0e3cec799945105ab4d302fb0" ON "training_locations" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_c38d1cb347867330b2aaf02620" ON "training_rating_stats" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_add1beaeb87876d7a11c0a13f6" ON "training_rating_stats" ("rating_attribute_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_50852e62196afc5ed8f77c436d" ON "training_reviews" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_aad9d84d980a9d126e4b6a6564" ON "training_reviews" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_0f811822559fb32403d0f6f989" ON "training_reviews" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_756fdaa6a25fe53d1452a6bd42" ON "training_reviews" ("parent_review_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ad51ec2634da97d82a7bb75041" ON "training_referrals" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9cefe12fa823edf1121b4b5a4a" ON "training_referrals" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_b0b27f671ca9018f1f2a34b6f8" ON "training_refund_policy" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_15b5414d7db4683f1654b3ff0a" ON "trainings" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_6ec01ab63c4b9dd52ba6f22c37" ON "trainings" ("category_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_6625b28eccde3b23f0af6fdd53" ON "training_certificate_options" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9e93d1e4246632fb33fe00f59b" ON "experience_certificate_options" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_528c04a4379107f5a96b3d2f19" ON "vendor_requests" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_14a3f07ce47b9e4f0ecc23ac55" ON "vendor_requests" ("vendor_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3f3f88890b5286bf53f9e3fb6b" ON "faq" ("category_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_d7cf35dd78a6e3e676d97e1408" ON "training_wishlist" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_500c195b88668685af5e510e8a" ON "training_wishlist" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_29b712a84a366034475d5a4cad" ON "training_price_options" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_cc9caffd6ccdb058796a62c384" ON "training_slot_options" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3609a6a748913b81d1eaa941bd" ON "training_custom_prices" ("price_option_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_5261491ef57ffb992ef027d742" ON "training_custom_prices" ("slot_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_6bdc6cacb2d8b3de9668283b57" ON "training_custom_slots" ("slot_option_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7e2cf86409f802186bb53f3ed2" ON "training_custom_slots" ("schedule_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_af8a3d82c98963b6a4f392c27a" ON "training_schedule" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_15d8bd82c0632a5321c5e6d2b1" ON "training_status_history" ("training_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_d66b47af0e0436237b421bea8c" ON "experience_images" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9936434bd1993f782b74f20f0b" ON "experience_info_sections" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_d8fc05da50c6d18a96ab1e661b" ON "experience_docs" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_2c914491799d897fc0bbe8b79d" ON "experience_locations" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7e57124c00faaffbea7a79cab4" ON "experience_rating_stats" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_62d4b03152dbd9a534096b31e2" ON "experience_rating_stats" ("rating_attribute_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_b9e579d99397dc29b4d02929ba" ON "experience_reviews" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_a0d1d4b508a9e895475ed16759" ON "experience_reviews" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_815055590821a895d1e6c38e51" ON "experience_reviews" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_2c48047279b6bfaebd39597cfc" ON "experience_reviews" ("parent_review_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_8365a12027251391a37e8e12ab" ON "experience_referrals" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_54da660fa88e41ed37cf25f081" ON "experience_referrals" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_256d5e4c594294acb556447ae0" ON "experience_refund_policy" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_2eaa2548147ed186b5250eff00" ON "experiences" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_13109601470eeaa7549a00d537" ON "experiences" ("category_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_79f16169085411340c6c072be8" ON "experience_wishlist" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ff4b38cc97f906f4c80af7d9b6" ON "experience_wishlist" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7e664ef4634c25c6e5a6a2faad" ON "experience_slot_options" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_82e1f2f063c333ca60e8755fb5" ON "experience_schedule" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ea2dc3886296e9a3d3de96820c" ON "experience_custom_slots" ("slot_option_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_bd79a8fcddb62b0345904594ec" ON "experience_custom_slots" ("schedule_id")
        `);

    await queryRunner.query(`
            CREATE INDEX "IDX_b79e91ce656aeaf481850509f8" ON "experience_custom_prices" ("price_option_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_bc59c5abd45674bcf7f5e865e0" ON "experience_custom_prices" ("slot_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_23ec6623af32372fde96fd5a72" ON "experience_price_options" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_df32a7223345502735f29a82c4" ON "experience_status_history" ("experience_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_a64abb007b0d9065ee203560f9" ON "product_booking_schedule" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_f3aefcb7cf87b640f3fe8af33e" ON "product_booking_schedule" ("schedule_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_966c044126b06bf5390b9ad995" ON "booking_training_schedule" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_845f1e61859051b9a8388663dc" ON "booking_training_schedule" ("slot_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ad14df2c041204a692ed51f8f1" ON "booking_training_schedule" ("schedule_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7e3866eb49cf67b4bacb596e3c" ON "booking_training_option" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_753836b667e1900dcc62c0304e" ON "booking_totals" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_a0334057be4e192050595672b1" ON "booking_refund_policy" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_44607e13eb7d1b0aaf199e5a75" ON "bookings" ("order_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_12899d1ffe863f6193a4e249b6" ON "bookings" ("payout_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_cb3960d9aecf1d4f6384fc74a6" ON "bookings" ("invoice_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_64cd97487c5c42806458ab5520" ON "bookings" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_72dbd3365e2977161f9dec96b1" ON "bookings" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_84168a5f562072cc602bc6ac82" ON "bookings" ("booking_number")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_49b9f34ac2e43a9972123090c3" ON "product_wishlist" ("product_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_4b764abafac0eb9a52cb06d013" ON "product_wishlist" ("user_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_f13b42f09d4ba948869f76bf6b" ON "booking_experience_schedule" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_a5bd4cd784762ab990fbded695" ON "booking_experience_schedule" ("slot_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_6876babb160196e6016ad1b319" ON "booking_experience_schedule" ("schedule_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_0851d919c5d75881b689724bae" ON "booking_experience_option" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_f08e3c2eb4dfb37ae3acb3c4d5" ON "booking_history" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_ed0845452e48aac17fd5c4af9a" ON "booking_history" ("status_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3e8ecdec907bbf6d4cceb3ab2a" ON "order_history" ("order_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_4c1acbe8ce17d9ef7fabb641c7" ON "refund_history" ("refund_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_b56e2ec03b35a7caaaffe10024" ON "refund_request_history" ("refund_request_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_066a7fa3eb766591653f587d39" ON "refund_requests" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_7d54baba37f9a3e4a7227180f5" ON "refund_totals" ("refund_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_79e695ddb64f5784eb2e001719" ON "refunds" ("booking_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_519a208830066f3f7999b75631" ON "refunds" ("refund_request_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_347052e6fb2a83ced790940ce4" ON "refunds" ("payout_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_dc991d555664682cfe892eea2c" ON "invoice_items" ("invoice_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3f21e4e23c9369110c4f634997" ON "invoice_totals" ("invoice_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_d8f8d3788694e1b3f96c42c36f" ON "invoices" ("invoice_number")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_42385e42f092f26bd38df54971" ON "invoices" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_93be216113d6dcbf50fe025af9" ON "payouts" ("payout_number")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_539c61007e4ef70fcdd13cf56c" ON "payouts" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_821efd86337a4e1a4208fd4f08" ON "payouts" ("invoice_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_dd2890ce18a045993bf857d168" ON "bank_verifications" ("company_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_e47583dc59b3ffc4e4246c12a0" ON "concierge_request_history" ("concierge_request_id")
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX "public"."IDX_e47583dc59b3ffc4e4246c12a0"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_dd2890ce18a045993bf857d168"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_821efd86337a4e1a4208fd4f08"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_539c61007e4ef70fcdd13cf56c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_93be216113d6dcbf50fe025af9"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_42385e42f092f26bd38df54971"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_d8f8d3788694e1b3f96c42c36f"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3f21e4e23c9369110c4f634997"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_dc991d555664682cfe892eea2c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_347052e6fb2a83ced790940ce4"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_519a208830066f3f7999b75631"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_79e695ddb64f5784eb2e001719"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_7d54baba37f9a3e4a7227180f5"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_066a7fa3eb766591653f587d39"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_b56e2ec03b35a7caaaffe10024"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_4c1acbe8ce17d9ef7fabb641c7"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3e8ecdec907bbf6d4cceb3ab2a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ed0845452e48aac17fd5c4af9a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_f08e3c2eb4dfb37ae3acb3c4d5"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_0851d919c5d75881b689724bae"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_6876babb160196e6016ad1b319"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_a5bd4cd784762ab990fbded695"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_f13b42f09d4ba948869f76bf6b"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_4b764abafac0eb9a52cb06d013"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_49b9f34ac2e43a9972123090c3"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_84168a5f562072cc602bc6ac82"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_72dbd3365e2977161f9dec96b1"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_64cd97487c5c42806458ab5520"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_cb3960d9aecf1d4f6384fc74a6"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_12899d1ffe863f6193a4e249b6"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_44607e13eb7d1b0aaf199e5a75"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_a0334057be4e192050595672b1"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_753836b667e1900dcc62c0304e"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_7e3866eb49cf67b4bacb596e3c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ad14df2c041204a692ed51f8f1"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_845f1e61859051b9a8388663dc"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_966c044126b06bf5390b9ad995"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_f3aefcb7cf87b640f3fe8af33e"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_a64abb007b0d9065ee203560f9"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_df32a7223345502735f29a82c4"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_23ec6623af32372fde96fd5a72"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_bc59c5abd45674bcf7f5e865e0"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_b79e91ce656aeaf481850509f8"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_bd79a8fcddb62b0345904594ec"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ea2dc3886296e9a3d3de96820c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_82e1f2f063c333ca60e8755fb5"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_7e664ef4634c25c6e5a6a2faad"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ff4b38cc97f906f4c80af7d9b6"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_79f16169085411340c6c072be8"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_13109601470eeaa7549a00d537"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_2eaa2548147ed186b5250eff00"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_256d5e4c594294acb556447ae0"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_54da660fa88e41ed37cf25f081"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_8365a12027251391a37e8e12ab"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_2c48047279b6bfaebd39597cfc"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_815055590821a895d1e6c38e51"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_a0d1d4b508a9e895475ed16759"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_b9e579d99397dc29b4d02929ba"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_62d4b03152dbd9a534096b31e2"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_7e57124c00faaffbea7a79cab4"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_2c914491799d897fc0bbe8b79d"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_d8fc05da50c6d18a96ab1e661b"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9936434bd1993f782b74f20f0b"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_d66b47af0e0436237b421bea8c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_15d8bd82c0632a5321c5e6d2b1"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_af8a3d82c98963b6a4f392c27a"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_7e2cf86409f802186bb53f3ed2"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_6bdc6cacb2d8b3de9668283b57"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_5261491ef57ffb992ef027d742"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3609a6a748913b81d1eaa941bd"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_cc9caffd6ccdb058796a62c384"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_29b712a84a366034475d5a4cad"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_500c195b88668685af5e510e8a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_d7cf35dd78a6e3e676d97e1408"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3f3f88890b5286bf53f9e3fb6b"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_14a3f07ce47b9e4f0ecc23ac55"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_528c04a4379107f5a96b3d2f19"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9e93d1e4246632fb33fe00f59b"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_6625b28eccde3b23f0af6fdd53"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_6ec01ab63c4b9dd52ba6f22c37"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_15b5414d7db4683f1654b3ff0a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_b0b27f671ca9018f1f2a34b6f8"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9cefe12fa823edf1121b4b5a4a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ad51ec2634da97d82a7bb75041"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_756fdaa6a25fe53d1452a6bd42"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_0f811822559fb32403d0f6f989"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_aad9d84d980a9d126e4b6a6564"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_50852e62196afc5ed8f77c436d"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_add1beaeb87876d7a11c0a13f6"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_c38d1cb347867330b2aaf02620"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_e0e3cec799945105ab4d302fb0"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_85f8a98ff8db1eabd8bde60141"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ffe3369bece3a480d37ee66905"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_e9f0a2a3ffeb5de8e5fb0e9a8a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_529786c23a097d1983bda57022"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_88f90b1b9c635c14271e509cec"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_7e565bb04022376bf27ad10fc0"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_0803a02a8bf9997c8a5192da74"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_edc39bbee91705bb35b45d3dbc"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9a5f6868c96e0069e699f33e12"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_b417f1726f6ccafb18730adffb"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_730d0e87f5481ceb3cbb7b00a4"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_27d166edd89dc5f86eaff75ce5"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_c09a95bffa6559e7db1e9548cf"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_0a9812942542b75d849d915e71"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ade1363fca4505ad29e2e23755"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3c4f64b0efb6b9c24881d5e9d7"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_6d30d1b37c234ba19bf8a58eac"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_82d6cbfb203868fc18417d238d"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_26354d574280cc5b56f3a2d19a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_1d3fbb451c2b63d0a763f3ff5b"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_8306941b81cb5be7d521bdc083"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_df81139d2bacff3ced103d6e19"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3b7d4f4ba31397c662bb1edb7a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_7baeff00cd7879452924022823"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ce7248d5d38f0333de958f6409"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_4f166bb8c2bfcef2498d97b406"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_59ed1b18d3a243accc6d0003ac"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3d40c1993bffba775f0ffad0ca"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_7a5100ce0548ef27a6f1533a5c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_88d08ddf84bcc888df96f35f70"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_743cfee6046bb53196a1c61929"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_45b284f6ff4be100a25480f154"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_6e1ce7bdd205f592f4891a1d6b"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_06904389ee393c1e3fe56e2709"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9e768a6aa98e050ab4edc06a93"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_335e21c004f112a4d47038c771"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_ef1a1915f99bcf7a87049f7449"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_91ce7f02f0a96806b636b4dd40"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9ca0b3d3c1dcd9aa78959f7e01"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_6af9b4d4122e41a597ad8d39c0"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_c4c1d61aa6468554c7920a5d9d"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_12b2775ccaf8767e3232378aac"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_50edce2ca98cee788f870831da"
        `);
  }
}
