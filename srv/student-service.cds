using my.cap.app as db from '../db/schema';

service StudentService {

    entity Students  as projection on db.Students;
    entity Addresses as projection on db.Addresses;
}
