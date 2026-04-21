namespace my.cap.app;

entity Students {
    key student_id : Integer;
        name       : String(100);
        stream     : String(50);
        phone      : String(15);
        house      : String(100);
        addresses  : Composition of many Addresses on addresses.student = $self;
}

entity Addresses {
    key address_id   : Integer;
        city         : String(100);
        pin          : String(10);
        state        : String(50);
        student      : Association to Students;
        full_address : String(300);  // Computed via handler — never set by user
}
