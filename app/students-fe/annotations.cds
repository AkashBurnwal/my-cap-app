using StudentService from '../../srv/student-service';

annotate StudentService.Students with @UI : {
    HeaderInfo : {
        TypeName       : 'Student',
        TypeNamePlural : 'Students',
        Title          : { Value: name },
        Description    : { Value: stream }
    },

    LineItem : [
        { Value: student_id },
        { Value: name },
        { Value: stream },
        { Value: phone },
        { Value: house }
    ],

    Facets : [
        { $Type:'UI.ReferenceFacet', Label:'General Info', Target:'@UI.FieldGroup#General'},
        { $Type:'UI.ReferenceFacet', Label:'Addresses',    Target:'addresses/@UI.LineItem' }
    ],

    FieldGroup #General : {
        Data : [
            { Value: student_id },
            { Value: name },
            { Value: stream },
            { Value: phone },
            { Value: house }
        ]
    }
};

annotate StudentService.Addresses with @UI : {
    LineItem : [
        { Value: city },
        { Value: state },
        { Value: pin }
    ]
};